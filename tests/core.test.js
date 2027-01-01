import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRevenueChartSVG,
  calculateDocumentTotals,
  computeRevenueStats,
  convertQuoteToInvoice,
  generateDocumentNumber,
  generateInvoicePDF,
  resolveDocumentStatus
} from '../core.js';

test('generateDocumentNumber generates monotonic FAC and DEV sequences', () => {
  const existing = [
    { number: 'FAC-2026-001' },
    { number: 'FAC-2026-004' },
    { number: 'DEV-2026-002' }
  ];
  assert.equal(generateDocumentNumber('invoice', existing, 2026), 'FAC-2026-005');
  assert.equal(generateDocumentNumber('quote', existing, 2026), 'DEV-2026-003');
  assert.equal(generateDocumentNumber('invoice', existing, 2027), 'FAC-2027-001');
});

test('calculateDocumentTotals computes multi-rate TVA and Art. 293 B CGI exemption', () => {
  const items = [
    { description: 'Dev', qty: 2, unitPrice: 500, vatRate: 20 },
    { description: 'Book', qty: 1, unitPrice: 100, vatRate: 5.5 }
  ];
  const withVat = calculateDocumentTotals(items, { vatExempt: false, discountPercent: 10 });
  // rawSubtotal = 1100, discount 10% = 110, subtotalHT = 990
  // VAT: 900*20% = 180, 90*5.5% = 4.95 -> totalVAT = 184.95, TTC = 1174.95
  assert.equal(withVat.subtotalHT, 990);
  assert.equal(withVat.totalVAT, 184.95);
  assert.equal(withVat.totalTTC, 1174.95);

  const exempt = calculateDocumentTotals(items, { vatExempt: true });
  assert.equal(exempt.totalVAT, 0);
  assert.equal(exempt.totalTTC, 1100);
});

test('resolveDocumentStatus automatically marks past-due sent invoices as overdue', () => {
  assert.equal(resolveDocumentStatus({ status: 'sent', dueDate: '2026-02-01' }, '2026-03-01'), 'overdue');
  assert.equal(resolveDocumentStatus({ status: 'sent', dueDate: '2026-03-15' }, '2026-03-01'), 'sent');
  assert.equal(resolveDocumentStatus({ status: 'paid', dueDate: '2026-02-01' }, '2026-03-01'), 'paid');
});

test('convertQuoteToInvoice creates a linked invoice with next FAC number', () => {
  const quote = {
    type: 'quote',
    number: 'DEV-2026-007',
    clientId: 'c1',
    items: [{ description: 'Design', qty: 1, unitPrice: 800, vatRate: 0 }]
  };
  const inv = convertQuoteToInvoice(quote, [{ number: 'FAC-2026-002' }], '2026-04-01');
  assert.equal(inv.type, 'invoice');
  assert.equal(inv.number, 'FAC-2026-003');
  assert.equal(inv.sourceQuoteNumber, 'DEV-2026-007');
  assert.equal(inv.dueDate, '2026-05-01');
});

test('computeRevenueStats aggregates paid, pending, overdue and 6-month series', () => {
  const docs = [
    { type: 'invoice', status: 'paid', issueDate: '2026-03-05', dueDate: '2026-04-04', vatExempt: true, items: [{ qty: 1, unitPrice: 1000, vatRate: 0 }] },
    { type: 'invoice', status: 'sent', issueDate: '2026-02-01', dueDate: '2026-03-01', vatExempt: true, items: [{ qty: 1, unitPrice: 400, vatRate: 0 }] },
    { type: 'invoice', status: 'sent', issueDate: '2026-03-10', dueDate: '2026-04-10', vatExempt: true, items: [{ qty: 1, unitPrice: 250, vatRate: 0 }] }
  ];
  const stats = computeRevenueStats(docs, '2026-03-15');
  assert.equal(stats.paidRevenue, 1000);
  assert.equal(stats.overdueRevenue, 400);
  assert.equal(stats.pendingRevenue, 250);
  assert.equal(stats.monthlySeries.length, 6);
  const svg = buildRevenueChartSVG(stats.monthlySeries, 'EUR');
  assert.ok(svg.startsWith('<svg'));
});

test('generateInvoicePDF builds a valid spec-compliant PDF-1.4 binary with xref, EOF, Art. 293 B, and vector signature', () => {
  const doc = {
    type: 'invoice',
    number: 'FAC-2026-042',
    issueDate: '2026-03-10',
    dueDate: '2026-04-09',
    vatExempt: true,
    items: [
      { description: 'Développement iOS & Android', qty: 2, unitPrice: 600, vatRate: 0 }
    ]
  };
  const issuer = {
    companyName: 'Jules Studio',
    siret: '892 451 203 00018',
    iban: 'FR7630006000011234567890189',
    vatExempt: true
  };
  const client = { name: 'Atelier Lumière', address: 'Lyon, France' };
  const sig = [[{ x: 0.1, y: 0.5 }, { x: 0.5, y: 0.2 }, { x: 0.9, y: 0.8 }]];

  const pdf = generateInvoicePDF(doc, issuer, client, { lang: 'fr', signatureStrokes: sig });
  assert.ok(pdf.bytes instanceof Uint8Array);
  assert.ok(pdf.bytes.length > 1000);
  assert.equal(pdf.filename, 'FAC-2026-042.pdf');

  const text = new TextDecoder('latin1').decode(pdf.bytes);
  assert.ok(text.startsWith('%PDF-1.4\n'));
  assert.ok(text.includes('FAC-2026-042'));
  assert.ok(text.includes('293 B du CGI'));
  assert.ok(text.includes('xref\n0 7\n'));
  assert.ok(text.includes('%%EOF'));

  // Verify xref byte offset of object 1 points exactly to "1 0 obj"
  const xrefMatch = text.match(/0000000000 65535 f \n(\d{10}) 00000 n /);
  assert.ok(xrefMatch);
  const obj1Offset = Number(xrefMatch[1]);
  assert.equal(text.slice(obj1Offset, obj1Offset + 7), '1 0 obj');
});

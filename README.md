# FactureFlash

**Générateur mobile de Factures & Devis PDF pour Freelances et Auto-Entrepreneurs (iOS / Android / Web)** — 100 % hors-ligne, moteur binaire **PDF 1.4 pur JS**, pad de signature manuscrite vectorielle, mentions légales françaises intégrées.

## Fonctionnalités
- **Profil Émetteur complet** : Raison sociale, SIRET, adresse, IBAN/BIC, bascule **Auto-entrepreneur (TVA non applicable, art. 293 B du CGI)** ou TVA multi-taux (`0 %`, `5,5 %`, `10 %`, `20 %`).
- **Carnet Clients** avec suivi automatique du chiffre d'affaires facturé par client.
- **Factures & Devis dynamiques** : numérotation automatique (`FAC-2026-001` / `DEV-2026-001`), lignes illimitées, remise, calcul HT/TVA/TTC précis au centime, conversion Devis → Facture en 1 tap.
- **Suivi des statuts & impayés** : Brouillon, Envoyée, Payée, détection automatique « En retard », graphique SVG du CA sur 6 mois.
- **Pad de Signature HTML5 Canvas** : signature tracée au doigt/souris et dessinée en vecteurs nets sur le PDF exporté.
- **Vrai générateur PDF 1.4 natif (zéro dépendance)** : produit un fichier `.pdf` binaire A4 valide (table `xref` exacte, encodage WinAnsi, tableaux, mentions légales et signature vectorielle) téléchargeable et partageable hors-ligne.
- **Bilingue FR / EN** (🇫🇷 / 🇬🇧), thème Sombre / Clair, onboarding 3 cartes, haptique Capacitor.
- **Monétisation App Store compliant** : Abonnements (`€6.99/sem`, `€12.99/mois`, `€69.99/an`) + **Achat unique à vie (`€79.99`)** + bouton **Restaurer les achats**.

## Démarrage rapide & Tests
```bash
npm test
npm start
```

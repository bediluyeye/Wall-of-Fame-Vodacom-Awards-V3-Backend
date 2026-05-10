# Backend - Wall of Fame

API Node.js/Express du portail Wall of Fame.

## Stack

- Node.js
- Express 5
- TypeScript
- Passport.js avec strategie locale
- Express session
- ExcelJS pour l'export `.xlsx`
- Donnees en memoire pour la demo

## Installation

Depuis le dossier `backend`:

```bash
npm install
```

## Configuration

Copier le fichier d'exemple si necessaire:

```bash
cp .env.example .env
```

Variables disponibles:

```text
PORT=4000
FRONTEND_URL=http://localhost:3000
SESSION_SECRET=change-me-in-production
```

## Demarrage

```bash
npm run dev
```

L'API demarre sur:

```text
http://localhost:4000
```

Healthcheck:

```text
GET /health
```

## Build

```bash
npm run build
npm run start
```

## Authentification

Passport.js gere le login email/mot de passe avec sessions HTTP.

Endpoints:

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

## Roles

- `USER`: consultation profil.
- `HOD`: nominations, vue departement, elections et resultats departement.
- `HR_ADMIN`: vue globale, commentaires, export Excel, historique Vodacom.
- `HRBP`: resultats departement, historique departement et arbitrage.

## Endpoints principaux

Employees:

- `GET /api/employees`
- `GET /api/employees/me`

Nominations:

- `GET /api/nominations/mine`
- `GET /api/nominations/department`
- `GET /api/nominations/all`
- `GET /api/nominations/export`
- `GET /api/nominations/:id/comments`
- `POST /api/nominations`

Elections:

- `GET /api/elections/mine`
- `GET /api/elections/department`
- `GET /api/elections/results`
- `GET /api/elections/all`
- `POST /api/elections`
- `POST /api/elections/arbitrate`

## Regles metier implementees

- Un HOD peut nommer uniquement un agent de sa division et de son departement.
- Une nomination exige au moins deux commentaires valides.
- Les commentaires doivent utiliser les categories autorisees:
  - `earn_customer`
  - `loyalty`
  - `experiment_and_learn_fast`
  - `get_it_done_together`
- Un HOD peut elire uniquement parmi les nominees de son departement.
- Un HRBP peut arbitrer uniquement dans son departement.
- Un HR Admin peut consulter et exporter toutes les nominations.
- Les contraintes de dates ne sont pas activees: nomination, election, vote et arbitrage restent disponibles a tout moment.

## Comptes demo

Mot de passe commun:

```text
password123
```

- `agent@vodacom.cd`
- `hod.sales@vodacom.cd`
- `hod.network@vodacom.cd`
- `hr.admin@vodacom.cd`
- `hrbp@vodacom.cd`

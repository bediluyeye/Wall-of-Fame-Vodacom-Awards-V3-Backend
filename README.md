# Wall of Fame

Application web rouge et blanche pour gerer les nominations, elections/votes et publications des meilleurs employes.

## Structure

- `frontend`: Next.js 16, React 19, TypeScript, composants style shadcn.
- `backend`: Node.js, Express, TypeScript, Passport.js, session auth.

## Lancer le projet

```bash
npm run install:all
npm run dev
```

Frontend: `http://localhost:3000`  
Backend: `http://localhost:4000`

## Comptes de demo

Tous les comptes utilisent le mot de passe `password123`.

- `agent@vodacom.cd`: utilisateur simple
- `hod.sales@vodacom.cd`: HOD Sales
- `hod.network@vodacom.cd`: HOD Network
- `hr.admin@vodacom.cd`: HR Admin
- `hrbp@vodacom.cd`: HRBP

## Couverture fonctionnelle

- Login email/mot de passe et page "about me".
- HOD: creer une nomination, ajouter au moins deux commentaires categories, soumettre, voir son historique.
- HOD: voir les nominees de son departement, consulter les commentaires, elire un meilleur employe, voir l'historique et les resultats.
- HR Admin: voir tous les nominees, voir tous les commentaires, exporter les nominees au format Excel `.xlsx`, voir l'historique global Vodacom.
- HRBP: voir les resultats et historiques de son departement, choisir un meilleur employe en cas d'ex aequo ou vacance, soumettre l'arbitrage.
- Les conditions de dates ne sont pas activees: nomination, election, vote et arbitrage sont permis a tout moment.

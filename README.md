<div align="center">

  <p align="center">
    <img src="./public/assets/logo.png" alt="STAR Challenge" height="72" />
  </p>

  <h1 align="center">STAR Challenge — Admin Dashboard</h1>

  <p align="center">
    Tableau de bord d'administration moderne, ergonomique et hautement personnalisable pour piloter la plateforme STAR Challenge.
  </p>

  <p align="center">
    <img alt="React" src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white" />
    <img alt="MUI" src="https://img.shields.io/badge/MUI-7-007fff?logo=mui&logoColor=white" />
    <img alt="React Router" src="https://img.shields.io/badge/Router-7-CA4245?logo=reactrouter&logoColor=white" />
    <img alt="Recharts" src="https://img.shields.io/badge/Recharts-3-0088fe" />
    <img alt="License" src="https://img.shields.io/badge/License-Private-lightgrey" />
  </p>

---

  <p align="center">
    <img src="./public/assets/demo/dash.png" alt="Aperçu du dashboard" width="800" />
  </p>

</div>

## Sommaire

- Présentation
- Fonctionnalités clés
- Stack & Architecture
- Dépôts GitHub
- Démarrage rapide
- Configuration (.env)
- Routes & navigation
- Thème & design system
- API attendue
- Captures d'écran
- Dépannage
- Contacts

## Présentation

Ce tableau de bord permet aux administrateurs de superviser l'écosystème STAR Challenge : utilisateurs, défis, critères, participants, gagnants, performances, étoiles, paliers et récompenses. L'interface s'appuie sur Material UI 7, un thème light/dark soigné et des visualisations Recharts pour fournir des insights clairs et actionnables.

## Fonctionnalités clés

- Authentification JWT avec interception Axios (Bearer) et protection de routes.
- Thème clair/sombre persistant (localStorage) et palette de marque (vert #036955, jaune #acd307).
- Navigation fluide avec layout responsive (sidebar + app bar sticky, hide-on-scroll).
- Tableaux de bord analytiques avec KPIs, graphiques barres/ligne/camembert (Recharts).
- Système de notifications snackbars (notistack) prêt à l'emploi.
- Formulaires modernes (Formik + Yup).
- Architecture modulaire (contexts, services, pages, composants réutilisables).

## Stack & Architecture

- Frontend: React 19, React Router DOM 7, Material UI 7, Emotion, Recharts
- Données: Axios (+ intercepteur JWT), date-fns
- Formulaires: Formik, Yup
- Notifications: notistack

Arborescence (extrait utile):

```text
src/
	App.js                 # Routing, providers, layout
	auth/                  # AuthContext, PrivateRoute
	components/            # Layout, Sidebar, cartes, formulaires…
	context/               # ThemeContext, ClassementContext
	pages/                 # Dashboard, Users, Challenges, Criteria, Participants…
	services/              # statisticsService (APIs statistiques)
	theme/                 # Thème MUI (light/dark, couleurs marque)
	utils/api.js           # Axios instance (baseURL configurable)
public/assets/demo/      # Captures d'écran de démonstration
```

## Dépôts GitHub

- Backend — starChallenge_backend: [github.com/fekikarim/starChallenge_backend](https://github.com/fekikarim/starChallenge_backend)
- Frontend — star_frontend: [github.com/fekikarim/star_frontend](https://github.com/fekikarim/star_frontend)

## Démarrage rapide

Pré-requis: Node.js 18+ (LTS recommandé) et npm.

1. Cloner le dépôt et installer les dépendances.
2. Copier `.env.example` vers `.env` et ajuster les variables.
3. Lancer le serveur de dev.

Commandes NPM:

- `npm start` — démarre l'app en mode développement (<http://localhost:3000>)
- `npm run build` — build de production dans `build/`
- `npm test` — lance les tests (si présents)

## Configuration (.env)

Le client consomme une API REST sécurisée par JWT. Configurez l'URL de base :

```env
REACT_APP_API_BASE_URL=http://localhost:3000/api
```

Exemple complet: voir `.env.example`.

Le token JWT est stocké dans `localStorage` sous la clé `jwt_token`. Le décodage (jwt-decode) extrait les méta‑données de l'utilisateur pour l'UI.

## Routes & navigation

Routes sécurisées via `PrivateRoute` :

- `/` — Tableau de bord (KPIs + graphiques)
- `/utilisateurs` — Gestion des utilisateurs
- `/challenges` — Défis
- `/criteres` — Critères
- `/participants` — Participants
- `/gagnants` — Gagnants
- `/performances` — Performances
- `/classement` — Classement
- `/etoiles` — Étoiles
- `/paliers` — Paliers
- `/recompenses` — Récompenses
- `/login` — Authentification (publique)

## Thème & design system

- Palette: vert STAR (#036955), jaune (#acd307) + variations dark/light.
- Typographie: Inter (fallback système).
- Composants MUI surchargés (boutons, tables, chips, dialogs) pour une cohérence visuelle premium.
- Mode sombre/clair: persistance via `localStorage`, toggle dans la sidebar.

## API attendue

Points d'accès utilisés par le tableau de bord analytique :

- `GET /stats/overview` — KPIs globaux (utilisateurs, challenges, performances, récompenses, growth…)
- `GET /stats/challenges` — Données agrégées par challenge (participants, gagnants)
- `GET /stats/performances` — Tendances, top performeurs, distribution des scores
- `GET /stats/recompenses` — Répartition par type et évolution mensuelle

Le client enverra l'en-tête `Authorization: Bearer <token>` si `jwt_token` est présent. Gérez les erreurs 401 côté serveur ; le client invalide le token au besoin.

## Captures d'écran

<p align="center">
  <picture>
    <img alt="Dashboard — Vue générale" src="./public/assets/demo/dash-light.png" width="920">
  </picture>
</p>

## Dépannage

- Aucune donnée au chargement ? Vérifiez `REACT_APP_API_BASE_URL` et la disponibilité du backend. Le dashboard bascule sur des données d'exemple si l'API est inaccessible.
- 401/Token invalide ? Le client nettoie `jwt_token` et redirige vers `/login`.
- Styles MUI incohérents ? Purgez le cache du navigateur et redémarrez le serveur de dev.

—

## Contacts

Pour toute question, suggestion ou demande de support, contactez :

- Karim — email : [feki.karim28@gmail.com](mailto:feki.karim28@gmail.com) • LinkedIn : [linkedin.com/in/karimfeki](https://www.linkedin.com/in/karimfeki)
- Nesrine — email : [nesrine.derouiche15@gmail.com](mailto:nesrine.derouiche15@gmail.com) • LinkedIn : [linkedin.com/in/nesrine-derouiche](https://www.linkedin.com/in/nesrine-derouiche)

—

© STAR Challenge — Tableau de bord d'administration.

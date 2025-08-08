<div align="center">

	<picture>
		<source media="(prefers-color-scheme: dark)" srcset="./public/assets/logo-dark.svg">
		<source media="(prefers-color-scheme: light)" srcset="./public/assets/logo-light.svg">
		<img alt="STAR Challenge" src="./public/assets/logo.png" height="72" />
	</picture>

	<h1>STAR Challenge — Admin Dashboard</h1>
	<p>Tableau de bord d'administration moderne, ergonomique et hautement personnalisable pour piloter la plateforme STAR Challenge.</p>

	<p>
		<a href="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white"><img alt="React" src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white" /></a>
		<a href="https://img.shields.io/badge/MUI-7-007fff?logo=mui&logoColor=white"><img alt="MUI" src="https://img.shields.io/badge/MUI-7-007fff?logo=mui&logoColor=white" /></a>
		<a href="https://img.shields.io/badge/Router-7-CA4245?logo=reactrouter&logoColor=white"><img alt="React Router" src="https://img.shields.io/badge/Router-7-CA4245?logo=reactrouter&logoColor=white" /></a>
		<a href="https://img.shields.io/badge/Recharts-3-0088fe"><img alt="Recharts" src="https://img.shields.io/badge/Recharts-3-0088fe" /></a>
		<a href="https://img.shields.io/badge/License-Private-lightgrey"><img alt="License" src="https://img.shields.io/badge/License-Private-lightgrey" /></a>
	</p>

	<picture>
		<source media="(prefers-color-scheme: dark)" srcset="./public/assets/demo/dash-dark.png">
		<source media="(prefers-color-scheme: light)" srcset="./public/assets/demo/dash-light.png">
		<img alt="Aperçu du dashboard" src="./public/assets/demo/dash.png" style="max-width: 100%; border-radius: 12px; box-shadow: 0 6px 24px rgba(0,0,0,.08);" />
	</picture>

</div>

## Sommaire

- Présentation
- Fonctionnalités clés
- Stack & Architecture
- Démarrage rapide
- Configuration (.env)
- Routes & navigation
- Thème & design system
- API attendue
- Captures d'écran
- Dépannage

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

```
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

## Démarrage rapide

Pré-requis: Node.js 18+ (LTS recommandé) et npm.

1) Cloner le dépôt et installer les dépendances.
2) Copier `.env.example` vers `.env` et ajuster les variables.
3) Lancer le serveur de dev.

Commandes NPM:

- `npm start` — démarre l'app en mode développement (http://localhost:3000)
- `npm run build` — build de production dans `build/`
- `npm test` — lance les tests (si présents)

## Configuration (.env)

Le client consomme une API REST sécurisée par JWT. Configurez l'URL de base :

```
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

<div align="center">
	<picture>
		<source media="(prefers-color-scheme: dark)" srcset="./public/assets/demo/dash-dark.png">
		<source media="(prefers-color-scheme: light)" srcset="./public/assets/demo/dash-light.png">
		<img alt="Dashboard — Vue générale" src="./public/assets/demo/dash.png" width="920" style="border-radius:12px;" />
	</picture>
</div>

## Dépannage

- Aucune donnée au chargement ? Vérifiez `REACT_APP_API_BASE_URL` et la disponibilité du backend. Le dashboard bascule sur des données d'exemple si l'API est inaccessible.
- 401/Token invalide ? Le client nettoie `jwt_token` et redirige vers `/login`.
- Styles MUI incohérents ? Purgez le cache du navigateur et redémarrez le serveur de dev.

—

© STAR Challenge — Tableau de bord d'administration.

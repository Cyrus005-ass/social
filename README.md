# Agents Social

Interface React + TypeScript pour piloter des sprints social media, avec un shell produit, des donnees mockees et une integration Afri via Lewis Build Africa.

## Scripts utiles

- `npm run dev` lance le front Vite et l'API locale en meme temps.
- `npm run dev:client` lance seulement le front.
- `npm run dev:api` lance seulement le proxy API local.
- `npm run build` genere le build de production.
- `npm run lint` verifie le code avec ESLint.

## Variables d'environnement

Copier `.env.example` vers `.env.local` et definir au minimum :

- `AFRI_API_KEY`
- `AFRI_BASE_URL=https://build.lewisnote.com/v1`
- `AFRI_MODEL_CHAT=claude-sonnet-4.7`
- `API_PORT=8787`
- `VITE_API_BASE_URL=http://127.0.0.1:8787` pour le dev local uniquement
- `FEDAPAY_SECRET_KEY`
- `FEDAPAY_ENVIRONMENT=sandbox`
- `FEDAPAY_CURRENCY_ISO=XOF`
- `FEDAPAY_CALLBACK_URL` optionnel

En production Vercel, ne renseigne pas `VITE_API_BASE_URL`. Le front utilisera automatiquement les fonctions `/api` du meme domaine.

## Deploy Vercel

- le front Vite sort dans `dist`
- les routes React sont redirigees vers `index.html` via `vercel.json`
- l'API Lewis/Afri fonctionne sur Vercel via `api/health.js` et `api/assistant/chat.js`
- l'API FedaPay sandbox fonctionne sur Vercel via `api/payments/fedapay/*`
- definir dans Vercel au minimum `AFRI_API_KEY`, `AFRI_BASE_URL` et `AFRI_MODEL_CHAT`
- definir dans Vercel `FEDAPAY_SECRET_KEY`, `FEDAPAY_ENVIRONMENT=sandbox` et `FEDAPAY_CURRENCY_ISO=XOF`

## FedaPay sandbox

- un module `Payment Lab` permet maintenant de creer une transaction sandbox depuis l interface
- le backend cree la transaction, genere un token et renvoie l URL de checkout FedaPay
- la page `/payments/return` relit ensuite le statut de transaction via le backend
- il reste possible d'ajouter plus tard un webhook serveur pour la reconciliation asynchrone, mais le tunnel sandbox est deja testable

## Etat actuel

- cockpit, signal room et sprint builder navigables
- proxy API local et fonctions Vercel pour appeler Lewis Build Africa sans exposer la cle au navigateur
- payment lab FedaPay sandbox avec page de retour de statut
- synthese IA dans `Signal Room`
- generation de brief IA dans `Sprint Builder`

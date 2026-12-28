# Ma cuisine (Next.js)

```bash
npm install
npm run dev
```

Sans variables d'environnement, le site marche sans comptes.

## Mise en ligne, gratuite

### 1. Supabase
1. Créer un projet sur https://supabase.com (offre Free).
2. SQL Editor : coller `supabase.sql` et exécuter.

### 2. Vercel
1. https://vercel.com, se connecter avec GitHub, importer ce dépôt.
2. **Root Directory : `web`**.
3. Environment Variables : celles de `.env.example` (URL et clé `publishable`/`anon` : Supabase > Project Settings > API).
4. Déployer, puis noter l'adresse `https://….vercel.app`.

### 3. Connexion Google
1. https://console.cloud.google.com : créer un projet, configurer l'écran de consentement (externe, puis publier), créer un identifiant OAuth « Application Web ».
2. URI de redirection autorisée : `https://<projet>.supabase.co/auth/v1/callback`.
3. Supabase > Authentication > Providers > Google : coller l'ID et le secret, activer.
4. Supabase > Authentication > URL Configuration : Site URL = l'adresse Vercel ; Redirect URLs = `https://….vercel.app/**`.
5. Désactiver le provider Email (non utilisé).

### 4. Te déclarer admin
Te connecter une fois sur le site, puis dans le SQL Editor :
`insert into admins select id from auth.users where email = 'TON_ADRESSE';`

## Ajouter une recette au site
Soit la créer dans l'appli, la proposer et la valider, soit l'ajouter dans `lib/recettes.js`.

## À savoir
- Vercel Hobby est réservé à un usage non commercial.
- Supabase Free met le projet en pause après 7 jours de faible activité.

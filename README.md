# Ma cuisine

Recettes guidées pas à pas, installables sur téléphone. Site statique : aucune compilation.

## Ajouter une recette

1. Copier `recettes/_modele.js` vers `recettes/nom.js` et le remplir.
2. Ajouter `<script src="recettes/nom.js"></script>` dans `index.html`.

Les modifications faites dans l'appli restent dans le navigateur de chacun.

## Activer les recettes proposées (Supabase, gratuit)

1. Créer un projet sur https://supabase.com.
2. SQL Editor : coller `supabase.sql` et exécuter.
3. Authentication > Users > Add user : ton adresse et un mot de passe.
4. SQL Editor : `insert into admins select id from auth.users where email = 'TON_ADRESSE';`
5. Dans `config.js`, mettre l'URL du projet et la clé `anon` / `publishable` (jamais `service_role`).

La page admin est à l'adresse `#/admin`.

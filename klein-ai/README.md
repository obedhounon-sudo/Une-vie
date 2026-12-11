# Klein AI

Application web progressive bilingue (français/anglais), conçue pour mobile et ordinateur.

## Fonctions disponibles dans cette version
- Interface responsive, thème sombre/clair et navigation bilingue.
- Chat avec historique local sur l'appareil.
- Connexion à un backend IA via une URL configurable dans Paramètres.
- Saisie vocale via Web Speech API lorsque le navigateur la prend en charge.
- Import de fichiers TXT/Markdown et extraction de texte PDF via PDF.js.
- Option de mémoire locale, désactivable, et effacement des données locales.
- PWA avec service worker.

## Architecture
- `index.html`, `style.css`, `app.js` : application cliente.
- `worker/` : API Cloudflare Worker. La clé du fournisseur IA reste dans un secret côté serveur.
- GitHub Pages héberge uniquement le client statique. Déployer le Worker séparément, puis coller son URL dans Paramètres.

## Déployer l'API (Cloudflare Workers)
1. Installer Node.js et Wrangler.
2. Depuis le dossier `klein-ai/worker`, exécuter `npm install`.
3. Vérifier que ALLOWED_ORIGIN dans wrangler.toml correspond exactement à l'origine de ton site GitHub Pages (sans le chemin /Une-vie/klein-ai).\n4. Créer le secret avec `npx wrangler secret put OPENAI_API_KEY`.
5. Déployer avec `npx wrangler deploy`.
6. Copier l'URL du Worker dans Klein AI > Paramètres.

Le Worker utilise l'API OpenAI compatible Chat Completions. Le modèle par défaut est `gpt-4o-mini`, configurable avec le secret/variable `OPENAI_MODEL` dans l'environnement Worker. L'utilisation du fournisseur peut être payante et nécessite un compte et une clé valides.

## Limites transparentes
La génération d'images et de vidéos, les comptes multi-appareils et la mémoire cloud ne sont pas encore implémentés. La mémoire actuelle est locale au navigateur. Le moteur conversationnel ne répond réellement qu'après déploiement du Worker et configuration du secret. Ne jamais placer de clé API dans le code client ou dans GitHub.

## GitHub Pages
Activer Pages sur la branche principale et le dossier racine du dépôt. L'application est alors accessible sous `/Une-vie/klein-ai/` si le dépôt est publié sous le site utilisateur/projet correspondant.

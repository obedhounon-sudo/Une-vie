# Une Vie — notes de projet (à lire en début de nouvelle conversation)

Utilisateur francophone (Togo, téléphone uniquement). Répondre en français, concis, honnête sur les limites.
Habitude : après une mise à jour → push GitHub (obedhounon-sudo/Une-vie), republier si besoin, envoyer l'APK.

## Liens
- Web : https://obedhounon-sudo.github.io/Une-vie/
- itch.io (page du jeu) : https://obedklein.itch.io/une-vie  (profil : https://obedklein.itch.io/)
- Uptodown : https://une-vie.en.uptodown.com/android
- Uptodown CV Express : https://com-obedklein-cvexpress.fr.uptodown.com/android ; Facture Express : https://facture-express.en.uptodown.com/android ; Stock Express : pas encore publié.
- APK courant : release test-35 (une-vie-1.0.35.apk), construit par .github/workflows/build.yml à chaque push sur main.
- Un push sur main déclenche un build ; mettre « [skip ci] » dans le message pour l'éviter.

## Jeu (index.html, fichier unique ~9500 lignes)
- Langues : français (source), anglais, espagnol, portugais (Brésil). Dictionnaires EN/ES/PT = blocs `Object.assign(EN|ES|PT, {...})` ; clés = textes français. `T(s)` : langue → dictionnaire, repli EN, sinon français. `pickLang`, `setLang`, onglet Réglages > Langue (Auto/Français/English/Español/Português).
- Manquant : ~3 700 textes français (surtout événements récents, ex. enfance « ec_* ») ne sont traduits dans aucune langue.
- Pubs : Unity Ads (gameId 800433452, placements Rewarded_Android / Interstitial_Android) + AdMob ajouté (plugin android-plugin/AdmobPlugin.java, nom « AdmobBridge »).
  - ID application AdMob : ca-app-pub-8084516023976901~7245883743 (injecté dans le manifeste par le workflow).
  - À FAIRE : l'utilisateur doit créer dans AdMob un bloc Récompensée et un bloc Interstitielle et donner leurs IDs (avec « / »). Les mettre dans `ADS.admob = { rewarded: "", inter: "" }` (index.html, section PUBLICITÉS). Tant que vides → Unity seul. Application AdMob en « Examen requis ».
- Version « jam/ » : copie avec graphismes en images (emoji PNG), HTML.

## Reprise de la traduction (dossier traduction/)
- lots/p_001…p_062.json : petits lots de 60 textes {français: ""}.
- resultats/resultat_p_001…036.json : déjà traduits (en/es/pt) et validés (2 160 textes) ; resultat_partiel_5_7.json (239 textes valides récupérés).
- resultats/resultat_lot_01…04.json : 4 anciens lots (≈990 textes) déjà traduits, même format.
- À traduire : p_037…p_062 (non faits). Rien n'est encore fusionné dans index.html : lancer merge.py sur tout le dossier resultats/ (total prêt ≈3 400 textes sur ≈4 900).
- Format de résultat : {"texte français": {"en":"…","es":"…","pt":"…"}} ; règles dans traduction/LISEZ-MOI.md.
- Fusion : `python3 traduction/merge.py index.html traduction/resultats` (valide les marqueurs {…}, ajoute des blocs Object.assign EN/ES/PT). Puis tester (Playwright, locale es-ES/pt-BR), pousser, envoyer l'APK.
- Une autre IA peut traiter les lots (limite : fichiers de résultat < 20 000 caractères à renvoyer en pièce jointe).

## Autre projet
- Reçus Scolaires : voir recus/NOTES-PROJET.md.

## Ma Boutique (jeu 2, boutique/)
- Gestion d'une boutique à Lomé, FR/EN. Web : https://obedhounon-sudo.github.io/Une-vie/boutique/ (PWA : manifest + sw.js). APK : workflow build-boutique.yml, tags boutique-N, fichier ma-boutique-1.0.N.apk (signé avec les mêmes secrets que Reçus).
- Sources : boutique/src/{data.js,engine.js,ui.js,style.css,shell.html}; `python3 boutique/src/build.py` produit boutique/index.html.
- Contenu v2 : 13 produits, 3 fournisseurs (fidélité, marchandage), météo + saisons + jours spéciaux togolais, 20 événements, concurrent, équipe à traits, 10 améliorations, Mobile Money, micro-crédit, succursales, missions du jour, 16 succès, scores locaux, scène SVG animée, sons, partage WhatsApp, 3 difficultés, seconde chance (famille), sauvegarde localStorage « maboutique_v2 ».
- Équilibrage testé par bot : objectif 4 000 000 F atteint vers le jour 150 (joueur parfait).
- Idées restantes : ES/PT, pubs (AdMob/Unity) dans l'APK, page itch.io, classement en ligne.

## AdMob de Ma Boutique
- ID application AdMob (Ma Boutique) : ca-app-pub-8084516023976901~2249843406 ; bloc récompensé : ca-app-pub-8084516023976901/1521543107 (dans boutique/src/data.js, ADMOB). Pas de bloc interstitiel.
- Utilisation : bouton « Regarder une pub » (+20 % de clients ce jour ; bonus de fin de journée). Visible uniquement dans l'APK (plugin boutique/android-plugin/AdmobPlugin.java, pont « AdmobBridge »).
- Attention : Une Vie utilise une AUTRE application AdMob (~7245883743) ; ses blocs sont encore à créer.
- Capacitor 'latest' exige Node >=24 : mettre node-version: 24 dans un workflow build-*.yml avant de le relancer (seuls build-dettes.yml est déjà à jour).

## Mise à jour 3 déc. 2026
- Écran de décès : « Partager ma vie » crée maintenant une carte image 1080×1350 (nom, années, cause, score, bonheur moyen, enfants, génération, courbe bonheur/santé, nécrologie) via `lifeCard()` ; partage natif (plugins @capacitor/filesystem + share ajoutés à package.json) ou téléchargement sur le web.
- Nationalité par défaut selon le fuseau horaire (`DEFC` : Africa/Lome → Togo, etc.), sinon France.
- Test bot (5 vies complètes en navigateur sans interface) : aucune erreur JS.

## Mise à jour 4 déc. 2026 — Pack 2.0
- Pègre (P.mob : rang, respect, chaleur ; actions mafiajoin/mafiajob/mafiapromo/mafiaquit ; mobYear() annuel).
- Défis (CHALS, sélecteur à la création, P.chal / P.chalState, récompense ⭐, carte dans l'onglet Moi).
- Rubans de fin de vie (RIBBONS, G.rib, bloc sur l'écran de décès, collection dans Moi).
- Gloire (P.fame : voie musique/cinéma/réseaux, niveaux 0-5, buzz ; catégorie d'actions "gloire" ; fameYear()), ruban Star, défi Légende mondiale.
- Arbre généalogique (carte dans Moi : ancêtres G.hist, partenaire, enfants).
- Classement mondial : table Supabase public.uv_scores (RLS : lecture publique, écriture par son propriétaire), lbSubmit() à chaque fin de vie (compte requis), lbShow() / lbCard() dans Moi.
- Animaux, voitures et permis existaient déjà.
- Politique (P.pol : Militant → Chef de l'État, popularité, élections, affaires ; polYear) + ruban/défi Président.
- Prison : actions limitées (évasion, bonne conduite, appel, étudier ; propriété a.jail) ; 1 action/an en prison.
- Armée (P.mil : Recrue → Général, gloire, solde, blessures ; milYear) + rubans Général/Vétéran.
- Émigration (action Loisirs, change de pays) + ruban Expatrié(e).
- Mise à jour : APP_VER dans index.html (59) + version.json à la racine ({latest, url}). L'app (Android seulement) lit https://obedhounon-sudo.github.io/Une-vie/version.json ; si latest > APP_VER, bouton « Mettre à jour » → Uptodown. RÈGLE : après avoir publié un APK sur Uptodown, incrémenter APP_VER dans le code de la version suivante et mettre version.json.latest = APP_VER de la version publiée sur Uptodown.
- Récompense quotidienne : G.daily {last, streak}, cycle 7 jours [1,1,2,2,3,3,8] ⭐ (+500 en vie le jour 7), fenêtre au lancement + carte dans Moi. APP_VER = 60.
- PACKAGE : l'APK Une Vie doit garder com.uneviejeu.simulation (Uptodown refuse com.obedklein.uneviejeu). Les workflows des autres apps copient android-plugin en remplaçant ce nom.
- Admin : carte « Administrateur » dans Moi, visible seulement si AUTH.email ∈ ADMINS (obedhounon@gmail.com) : ⭐, argent, stats, pègre/gloire/politique/armée au max, pays, rajeunir. Contrôle côté client uniquement. APP_VER = 62.
- Hasard et foi : loterie, prière, pèlerinage, repas aux démunis, semi-marathon (actions). APP_VER = 64.
- Karma + réincarnation (karmaScore, G.karmaLast, bonus de départ), tontine (P.tont, 10 membres), fêtes (famille/village), parrainer un jeune, Journal de vie (modal). APP_VER = 65.
- Entreprise (P.biz : 6 secteurs, employés, réputation, bilan annuel bizYear, agrandir/vendre/fermer ; valeur ajoutée au patrimoine) + rubans Chef d'entreprise/Patron de groupe/Serial entrepreneur. Correctif shareLife (P null). APP_VER = 66.
- Maladies (P.ill : paludisme, typhoïde, grippe, hypertension, diabète, TB, cancer) + action hôpital ; Défi du jour (×2 ⭐, même pour tous, hash de la date) ; fêtes togolaises (Evala, Épé-Ékpé, ignames, fête nationale). APP_VER = 67.
- Médias : media/audio (5 musiques MP3 générées par code : menu, life, tension, joy, sad), media/img (16 illustrations JPG dessinées par code). Sons (clic, année, victoire, mort) synthétisés via WebAudio. Réglages Son dans Moi (G.settings.mus / snd). build.yml copie media/ dans www/. APP_VER = 68.
- Illustrations v2 : personnages avec visage, bras, ombres, grain (script /tmp/au/art.py non conservé). APP_VER = 69.


## Mise à jour 11 décembre 2026 — V93
- Tableau « Votre trajectoire » enrichi dans `media/life-journey.js` : indice d'équilibre calculé à partir des statistiques réellement disponibles, indicateurs séparés santé/bonheur/forme/stress, conseil contextuel et accès aux onglets.
- Valeurs manquantes ignorées au lieu d'être remplacées artificiellement par 50 ; score non affiché si aucune statistique n'est détectée.
- Couche visuelle correspondante ajoutée à `media/life-scenes.css`, avec adaptation aux petits écrans et prise en compte de la réduction des animations.
- Les workflows GitHub Pages et Android injectent déjà `media/life-journey.js` au déploiement/build et passent la feuille de style en cache-bust v74.
- Commits V93 : `970d7bd` (JS), `9006cf9` (CSS). Vérifier les deux workflows après push.


## V94 — Relations familiales plus vivantes
- Quatre actions sociales : moment en famille, appel aux parents, accompagnement d'un enfant et retrouvailles avec la fratrie.
- Trois événements contextuels : réunion familiale, choix d'orientation d'un enfant et temps partagé avec des parents vieillissants.
- Les décisions font évoluer les liens déjà présents dans la sauvegarde (parents, frères/sœurs, enfants et partenaire), sans écraser les anciennes données.
- L'onglet Relations affiche un indice moyen des liens familiaux et un conseil qui varie selon leur niveau.
- Traductions ajoutées en anglais, espagnol et portugais.
- Le moteur est injecté dans la portée du jeu par les workflows Pages et Android, afin de conserver l'accès aux données et fonctions internes de la simulation.


## Mise à jour 17 décembre 2026 — Publicités
- APK Android : le workflow injecte les identifiants officiels de test AdMob (récompensée + interstitielle) et active le mode test Unity Ads. Cela permet de vérifier l'affichage, mais les annonces de test ne génèrent aucun revenu.
- AdMob : les requêtes sont configurées en non-personnalisé (npa=1).
- Web : ajout de `media/ads-web.js`, chargé par les workflows Pages et archive Web. Le bloc AdSense reste volontairement inactif tant que le site n'est pas approuvé et que le client `ca-pub-...` et le numéro de bloc ne sont pas renseignés.
- À faire avant monétisation réelle : créer les blocs rewarded/interstitial dans l'application AdMob Une Vie (app ID `ca-app-pub-8084516023976901~7245883743`), remplacer les IDs de test dans le workflow Android, désactiver le mode test seulement après validation ; approuver le domaine GitHub Pages chez AdSense puis renseigner les deux IDs dans `media/ads-web.js`.
- Ne jamais publier les annonces de test comme source de revenus. Les placements interstitiels restent espacés (tous les 5 ans de jeu) ; les récompenses sont déclenchées volontairement par le joueur.

## Reprise 26 décembre 2026 — New Era 2027
- Branche de travail : `new-year-2027-rework` (ne pas fusionner avant validation).
- Nouvelle identité visuelle : `media/new-era-2027.css` ; palette bleu nuit/teal/or, thème clair/sombre, cartes, statistiques, boutons, navigation et modales harmonisés.
- Moteur de transition : `media/new-era-2027-engine.js`, injecté avant `window.__retranslate` par les workflows Android, GitHub Pages et archive Web.
- Traductions : `media/new-era-2027-i18n.js`, chargé après les dictionnaires de compilation, FR source + EN/ES/PT.
- Accueil : carte « Une nouvelle année, une nouvelle histoire » dans l'écran de création.
- Nettoyage saisonnier : événements de Noël transformés en situations familiales/scolaires utilisables toute l'année. Les IDs internes sont conservés pour respecter les champs `P.seen` et `P.cd` des sauvegardes.
- Article `articles/festive-era-2026.md` passé en archive historique ; ne pas le supprimer.
- Tests réalisés : syntaxe JS des deux modules vérifiée ; harnais isolé exécuté avec succès ; vérification des événements modifiés, carte d'accueil et 28 entrées de traduction par langue.
- Non vérifié : build GitHub Actions réel, APK, rendu sur appareils et non-régression sur une sauvegarde réelle. La branche n'est pas fusionnée ni publiée.
- Prochain chantier : refonte UX des écrans actifs (Vie, Actions, Carrière, Relations, Patrimoine, Moi), amélioration des rapports annuels, cohérence des systèmes et tests complets. Ne pas réinitialiser les sauvegardes ni modifier le package Android.

## Phase 2 — Refonte des six écrans (branche New Era 2027)
- `media/new-era-2027-engine.js` enveloppe les six fonctions d'écran sans remplacer leur logique métier ni leurs actions : `tabVie`, `tabActions`, `tabCarriere`, `tabRel`, `tabPatri`, `tabMoi`.
- Chaque écran affiche un en-tête éditorial New Era 2027 et trois indicateurs calculés depuis l'état actuel du personnage.
- Le contenu existant de chaque onglet est conservé dans un conteneur interne ; les attributs `data-a` des actions ne sont pas modifiés.
- `media/new-era-2027.css` ajoute les styles des tableaux de bord, métriques, états responsive et préférence de réduction des animations.
- `media/new-era-2027-i18n.js` ajoute 35 nouvelles clés de traduction par langue pour EN/ES/PT (63 clés par langue au total dans le module).
- Nettoyage saisonnier renforcé : les 11 événements narratifs ciblés ne contiennent plus de mention de Noël/Père Noël/Christmas ni d'icône sapin dans leur version runtime. Les IDs historiques restent inchangés pour la compatibilité des sauvegardes.
- Vérifications locales isolées : syntaxe des deux modules JavaScript valide ; six wrappers produisent les bons conteneurs tout en conservant le HTML métier ; 11 événements testés sans référence saisonnière ; dictionnaires EN/ES/PT chargés avec 61 clés chacun.
- Les workflows Android, Pages et Web Package copient les fichiers de la branche et injectent le moteur, les traductions et la feuille de style ; les URLs de ressources sont versionnées en `v=2`.
- Toujours à faire : exécuter les workflows réels, tester les six écrans dans un navigateur et dans l'APK, puis tester les anciennes sauvegardes. Aucune fusion ou publication n'a été faite.

- Écran Actions : ajout d'un filtre instantané « Explorer par catégorie » (Santé, Esprit, Relations, Travail, Loisirs, Toutes). Les catégories sont enveloppées sans modifier les identifiants `data-a` des actions ; le filtre ne change ni les coûts ni les règles de disponibilité.
- Tests du filtre : 5 groupes générés, catégorie sélectionnée visible, 4 autres masquées ; chaînes EN/ES/PT chargées. Cache-bust des ressources New Era passé en `v=4`.

- Complément UX : filtres horizontaux instantanés ajoutés à l'écran Actions (toutes les catégories ou une catégorie précise) et à l'écran Relations (vie amoureuse, famille, enfants, amis). Les filtres utilisent des commandes `data-a` dédiées et délèguent toutes les autres actions au gestionnaire historique.
- Test isolé des filtres : 5 groupes Actions générés, catégorie choisie visible et 4 autres masquées ; 4 groupes Relations générés, catégorie choisie visible et les autres masquées. Les modules JS passent le parseur.
- Les nouvelles clés de navigation sont traduites en anglais, espagnol et portugais. Les styles restent accessibles au tactile avec défilement horizontal et états actifs.
- Durcissement de l'indicateur d'héritage : les sauvegardes plus anciennes sans compteurs `legacy` ou `spent` affichent désormais une valeur sûre au lieu de `NaN`.
- Les trois workflows ont été mis à jour pour charger les ressources de l'édition 2027 avec cache-busting ; les builds réels restent à lancer et vérifier.

## Suite de la phase 2 — parcours et relations
- Ajout d'une carte de conseil contextuel en haut de l'écran Études & carrière : les priorités changent selon que le personnage étudie, travaille, prépare sa vie active ou est à la retraite.
- Ajout d'un résumé du cercle relationnel : statut de couple, nombre d'amis et d'enfants, et moyenne des liens disponibles (sans créer de nouvelle donnée sauvegardée).
- Ajout de filtres par catégorie dans l'écran Actions. Le filtre agit uniquement sur l'affichage ; les boutons d'action existants et leurs identifiants sont conservés.
- Styles responsives et traductions EN/ES/PT ajoutés. Les nouvelles clés sont chargées après les dictionnaires historiques.
- Vérifications supplémentaires : les deux modules JS passent l'analyse syntaxique ; les panneaux carrière et relations ont été exercés dans un harnais isolé. Le filtre Actions est rendu et utilise les catégories déjà définies dans le jeu.
- Les workflows Android, GitHub Pages et Web Package référencent désormais les ressources v=4.

## Phase 3 — nouvelles activités et progression des compétences
- Ajout de six actions jouables au catalogue existant : programmation, musique, action solidaire, projet créatif, organisation du budget et réparation/fabrication.
- Chaque activité respecte une tranche d'âge adaptée, utilise les trois actions annuelles déjà prévues et alimente les compétences déjà présentes (informatique, musique, social, art, finances, bricolage).
- Les effets passent par le moteur `ACTIONS` / `resolveChoice` / `applyFx` existant ; aucune nouvelle propriété persistante n'est ajoutée à la sauvegarde.
- Les catégories sont celles du jeu : esprit, loisirs, social et travail. Les filtres New Era 2027 les rendent accessibles dans l'écran Actions.
- Traductions ajoutées en anglais, espagnol et portugais pour les six titres, descriptions et résultats.
- Vérifications isolées : syntaxe du moteur et du module de traduction valide ; les six actions sont bien enregistrées, leurs identifiants sont uniques, leurs catégories sont reconnues, leurs tranches d'âge sont définies et leurs effets de compétences sont présents.
- Ressources chargées par les workflows avec cache-busting CSS `v=5` et traductions `v=5`.
- À valider ensuite : lancement réel dans un navigateur, vérification des coûts/effets sur une partie, tests de sauvegardes anciennes et build Android.

- Correction complémentaire du filtre Actions : les cinq sections de catégories sont désormais construites à partir de leurs positions d'origine, puis reconstruites indépendamment. Cela évite qu'un filtre masque par erreur les catégories voisines.
- Test du rendu : cinq sections distinctes, toutes les six nouvelles activités visibles dans leurs catégories, filtre Travail affichant uniquement Travail et masquant les quatre autres catégories.


## Chantier New Era 2027 — phases 4 à 10
- **Phase 4 : monde vivant** — événements contextuels pour les études, les amitiés, la famille, le travail, le budget, la communauté et la retraite. Conditions d'âge et de situation, délais de réapparition et choix à conséquences.
- **Phase 5 : famille et générations** — panneau de repères familiaux branché sur les données existantes de génération, fratrie, enfants et amis. Aucun nouveau champ obligatoire de sauvegarde.
- **Phase 6 : vie sociale** — activités pour entretenir les amitiés, discuter avec son/sa partenaire et partager du temps en famille.
- **Phase 7 : études et carrière** — révisions collectives et formation professionnelle, conditionnées par la scolarité ou l'emploi.
- **Phase 8 : loisirs et projets** — exploration, carnet de souvenirs et entretien du logement.
- **Phase 9 : économie** — revue budgétaire et événement de dépense imprévue ; pas de promesse de rendement ni de mécanisme de pari.
- **Phase 10 : objectifs et récompenses** — objectifs de parcours visibles et nouveaux succès liés aux compétences, à l'équilibre de vie et aux découvertes.
- Traductions ajoutées pour les nouveaux contenus en anglais, espagnol et portugais.
- Compatibilité : les identifiants historiques restent inchangés ; les nouveaux événements/actions/succès sont ajoutés seulement si leur identifiant n'existe pas déjà. Les anciennes sauvegardes n'ont pas de propriété obligatoire supplémentaire.
- Validation effectuée : analyse syntaxique JavaScript des deux modules modifiés. Les tests complets en navigateur, les parties longues, les anciennes sauvegardes réelles et les builds Android/Web restent à effectuer via les workflows.

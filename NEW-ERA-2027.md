# Une Vie — New Era 2027

## Objectif
Refonte majeure du jeu pour l'entrée en 2027, en conservant les systèmes de simulation et les sauvegardes existants.

## Règles de migration
- Ne pas réinitialiser les sauvegardes locales, les identifiants de compte, les scores ou les données Supabase.
- Ne pas supprimer de mécanique existante sans migration et test.
- Garder le même identifiant Android `com.uneviejeu.simulation`.
- Conserver les quatre langues actuellement disponibles (FR, EN, ES, PT) et ajouter les nouvelles chaînes dans les dictionnaires existants.
- Déployer d'abord sur une branche dédiée, vérifier Web et Android, puis fusionner vers `main`.

## État d'avancement sur la branche `new-year-2027-rework`
- [x] Nouvelle feuille de style New Era 2027 créée et reliée aux workflows Pages, archive Web et Android.
- [x] Palette claire/sombre, cartes, statistiques, boutons, navigation et modales harmonisés.
- [x] Événements de Noël dédiés remplacés par des situations familiales/scolaires utilisables toute l'année.
- [x] Identifiants internes des événements conservés pour ne pas casser les données `seen` et `cd` des sauvegardes.
- [x] Traductions des nouveaux textes ajoutées en anglais, espagnol et portugais.
- [x] Carte de bienvenue New Era 2027 ajoutée à l'écran de création de personnage.
- [x] Article Festive Era 2026 archivé au lieu d'être supprimé.
- [ ] Vérifier les builds Web et Android, les quatre langues, les anciennes sauvegardes et le rendu sur petits écrans.
- [x] Refonte des six espaces de jeu : Vie, Actions, Études & carrière, Relations, Patrimoine et Moi.
- [x] Ajout d'en-têtes contextuels et de trois indicateurs utiles par écran.
- [x] Adaptation responsive des tableaux de bord, cartes et boutons aux petits écrans.
- [x] Traductions des nouveaux écrans en anglais, espagnol et portugais.
- [x] Filtres instantanés de catégories dans l'écran Actions, sans modifier les actions originales.
- [x] Filtres de navigation dans Relations : vie amoureuse, famille, enfants et amis.
- [x] Protection des indicateurs d'héritage contre les champs absents des anciennes sauvegardes.
- [x] Ajout d'un explorateur d'actions avec filtres instantanés : Santé, Esprit, Relations, Travail et Loisirs.
- [x] Nettoyage des dernières formulations saisonnières dans les événements narratifs concernés ; IDs historiques conservés.
- [x] Refonte des six espaces de jeu : Vie, Actions, Études & carrière, Relations, Patrimoine et Moi.
- [x] Ajout d'en-têtes contextuels et de trois indicateurs utiles par écran.
- [x] Adaptation responsive des tableaux de bord, cartes et boutons aux petits écrans.
- [x] Traductions des nouveaux écrans en anglais, espagnol et portugais.
- [x] Nettoyage des dernières formulations saisonnières dans les événements narratifs concernés ; IDs historiques conservés.
- [ ] Poursuivre la refonte des écrans et des systèmes de jeu avant fusion vers `main`.

## Phase A — Nouvelle identité visuelle
- Remplacer la direction visuelle héritée par le système New Era 2027.
- Harmoniser les couleurs claires/sombres, cartes, boutons, statistiques, navigation, modales et scènes.
- Vérifier les petits écrans et le mode réduction des animations.
- Le nouveau thème est chargé par les workflows Pages, archive Web et Android.

## Phase B — Nettoyage saisonnier
- Retirer uniquement les éléments de Noël/Nouvel An 2026 de l'interface du jeu.
- Garder les événements génériques et les fêtes permanentes du calendrier.
- Les éléments saisonniers situés dans le site Klein Games ou dans les autres mini-applications ne sont pas dans le périmètre du jeu Une Vie.

## Phase C — Refonte UX et gameplay
- Revoir l'accueil, la création de personnage, les onglets, les fiches, les choix et les écrans de fin de vie.
- Rendre les systèmes existants plus cohérents et plus faciles à découvrir.
- Ajouter du contenu jouable avec tests de non-régression.
- Contrôler l'accessibilité, les performances, les langues et la compatibilité mobile.

## Phase D — Validation et publication
- Tests de sauvegarde/import/export et reprise d'une partie existante.
- Tests des quatre langues, thème clair/sombre et petits écrans.
- Build APK de test, contrôle des artefacts, puis publication après validation.

- [x] Ajouter six activités jouables de développement personnel et de compétences.
- [x] Relier ces activités au système d'actions annuelles et aux compétences déjà sauvegardées.
- [x] Définir des tranches d'âge et des effets de jeu pour chaque nouvelle activité.
- [x] Traduire les nouvelles activités en anglais, espagnol et portugais.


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

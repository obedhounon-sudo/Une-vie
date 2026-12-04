# Une Vie — feuille de route « Next Generation »

Objectif : faire d'Une Vie un simulateur de vie de référence, capable de rivaliser avec les meilleurs jeux du genre, sans copier leurs contenus ni leur identité.

## Principes produit

- **Des choix qui comptent :** les décisions doivent avoir des conséquences différées, cohérentes et lisibles.
- **Une vraie simulation :** économie, santé, éducation, carrière, relations et société doivent interagir.
- **Des vies différentes :** le pays, la classe sociale, les traits et les événements doivent modifier les parcours.
- **Une progression durable :** héritage, générations, défis et collection doivent donner envie de recommencer.
- **Respect du joueur :** jeu jouable gratuitement, publicités facultatives et récompenses annoncées clairement.
- **Mobile d'abord :** interface rapide, accessible, utilisable sur petits écrans et avec une connexion limitée.

## État de départ déjà présent

Le jeu possède déjà notamment : 15 pays, quatre langues (FR/EN/ES/PT), école et métiers, relations et enfants, investissements et immobilier, animaux et voitures, justice, événements, défis, gloire, pègre, arbre généalogique, rubans, sauvegardes, compte cloud et classement.

La priorité est donc d'approfondir et fiabiliser les systèmes existants avant d'empiler des menus.

## Plan priorisé

### P0 — Fiabilité et fondations
- Ajouter un contrôle automatique de syntaxe JavaScript au dépôt.
- Tester les sauvegardes anciennes, l'import/export, la reprise après fermeture et la synchronisation cloud.
- Vérifier les calculs d'argent, les limites d'âge, les héritages et les actions disponibles.
- Auditer les permissions/RLS Supabase et les données personnelles avant d'étendre le classement.
- Établir une procédure de versionnage et de retour arrière.

### P1 — Une simulation vivante
- Créer des événements à conséquences différées : décisions qui reviennent plusieurs années plus tard.
- Donner plus de personnalité aux proches : objectifs, tempérament, confiance, conflits et évolution.
- Faire évoluer le monde : coût de la vie, chômage, inflation, crises, opportunités et changements politiques abstraits.
- Rendre les parcours propres à chaque pays : monnaie, coût des études, salaires, prestations et événements locaux.
- Mieux équilibrer les actions annuelles pour éviter les stratégies toujours gagnantes.

### P2 — Carrière, entreprises et patrimoine
- Ajouter création et gestion d'entreprises : capital de départ, employés, charges, ventes, réputation et risques.
- Ajouter des carrières à embranchements, formations, entretiens, négociations et reconversions.
- Donner une vraie profondeur aux actifs : entretien, crédit, loyers, impôts et transmission.
- Ajouter des objectifs financiers et des bilans annuels compréhensibles.

### P3 — Relations et générations
- Faire évoluer les relations selon les actes, la personnalité et le temps.
- Développer l'éducation des enfants, leurs talents, leurs choix et leurs relations.
- Rendre l'héritage plus stratégique : testament, partage, patrimoine familial et conflits de succession.
- Ajouter des biographies familiales consultables sur plusieurs générations.

### P4 — Présentation et accessibilité
- Améliorer la hiérarchie visuelle, les transitions, les retours d'action et les écrans de bilan.
- Ajouter des options de réduction des animations, tailles de texte et contrastes.
- Compléter les traductions EN/ES/PT et tester chaque langue.
- Optimiser le chargement, la mémoire et la consommation sur Android d'entrée de gamme.

### P5 — Communauté et modèle économique
- Défis hebdomadaires avec règles identiques pour tous et récompenses cosmétiques/progression équilibrées.
- Classements robustes contre les scores falsifiés et les doublons.
- Publicités récompensées facultatives, fréquence plafonnée et aucun blocage du jeu.
- Mesurer la rétention et les bugs avec des données minimales, transparentes et consenties.

## Critères avant chaque livraison

- Le JavaScript passe le contrôle de syntaxe.
- Une nouvelle partie peut être créée et terminée.
- Une sauvegarde peut être exportée puis importée.
- Une ancienne sauvegarde reste lisible ou bénéficie d'une migration explicite.
- Les parcours web et Android restent fonctionnels.
- Les actions et les récompenses sont testées sur plusieurs profils et pays.
- Les traductions des nouveaux textes sont fournies ou signalées comme incomplètes.

## Première livraison de cette branche

Mettre en place un contrôle de syntaxe automatique pour éviter de publier une régression JavaScript dans le fichier principal. Ce contrôle est une fondation, pas une prétention à certifier l'ensemble du gameplay.

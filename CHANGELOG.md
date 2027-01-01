# 1.0.1
- Caractéristiques supérieures : un dé bonus donné par une capacité ne marque plus la caractéristique comme supérieure et ne compte plus deux fois au jet ; un dé malus l'annule donc bien. L'astérisque reste affiché

# 1.0.0
- Nécessite la version 3.0.0 du système co2
- Fiches de personnage et de rencontre : la barre latérale affiche le bloc des défenses de co2 3.0.0, réduit à la RD globale et par type, modifiable depuis la fiche ; le Déplacement prend place à droite de la CG
- Fiches d'acteur : les onglets non sélectionnés sont lisibles en thème sombre (#17)
- Échelle de santé : tous les échelons s'affichent au-delà de 20 (personnage, rencontre, groupe) ; ils se partagent la largeur du ruban, qui ne défile plus que si la fenêtre est trop étroite (#15)
- Portée des armes : les fiches d'équipement et d'attaque proposent les portées relatives du livre (Au contact, Courte, Moyenne, Longue, Très longue, LdR p. 96) au lieu d'une valeur et d'une unité ; la liste des attaques de la rencontre affiche la portée par son nom (#5) ; un module d'univers peut revenir aux portées chiffrées par `CONFIG.COC2BASE.rangeCategories = null`
- Fiche d'arme : les champs « Qualités » et « Spécial », sans aucun choix en COC2, ne sont plus affichés
- Fiches d'équipement et de contenant : le poids et la rareté, absents des règles COC2, ne sont plus affichés ; le cadre « Poids et Valeur » devient « Valeur »
- Modificateurs de combat : nouvelles cibles « Bonus critique (contact) » et « Bonus critique (distance) », ajoutées au BC de l'arme sur une réussite critique et dans `@bc` ; Fin bretteur, Disciple (+AGI au contact) et Sniper (+PER à distance) ajoutent désormais leur caractéristique au BC, comme le prévoit le livre (#14)
- Critique automatique : une attaque au contact contre une cible inconsciente est une réussite critique automatique, comme contre une cible immobilisée (LdR p. 64)
- Armes à aire d'effet : les explosifs, le lance-grenade, le lance-roquette et le canon d'artillerie n'infligent plus de bonus critique (LdR p. 89 et 94) ; un BC saisi à 0 sur une arme n'est plus augmenté par les capacités
- Cartes de chat : sur une réussite critique, les dommages affichés pour chaque cible tiennent compte de sa RD par type, avec ses badges
- Dommages : le minimum de 1 DM avant la RD (LdR p. 114) est désormais appliqué par le système co2 3.0.0, qui remplace la surcharge du module ; la règle ne change pas
- Dommages : les types surnaturels (sacré, nécrotique) et les qualités de COF2 (magique, sort, argent, fer froid, béni, impie) ne sont plus proposés, le livre COC2 ne connaissant que la RD ; un module d'univers peut les rétablir par `CONFIG.COC2BASE.hiddenDamageTraits`
- Défenses : les résistances (÷2), immunités (×0) et vulnérabilités (×2) de co2, absentes du livre COC2 qui ne connaît que la RD, ne sont plus proposées, ni sur les fiches ni dans l'éditeur de modificateurs ; une valeur déjà saisie reste affichée ; un module d'univers peut les rétablir par `CONFIG.COC2BASE.hiddenDamageTraitModes`
- Formules : la TAI de l'acteur (1 Minuscule à 7 Gigantesque) est disponible sous `@tai`, et les DM de sa TAI (1d6 pour Moyen) sous `@taidm` : le Piétinement s'écrit `@taidm + @for` (#19)
- Effets supplémentaires des capacités : la liste « Inflige le(s) statut(s) » propose les états COC2 Asphyxié, Fatigué et Épuisé, et ne propose plus les états COF2 absents du livre (Affaibli, Étourdi, Invalide, Paralysé) (#18)
- Compendium, voies de combat : le bonus d'ATC d'Amateur (armes de contact, mains nues) devient une action à activer, « Arme de contact équipée » ou « Combat à mains nues », pour ne plus s'appliquer avec la mauvaise arme ; les trois Amateur (contact, distance, mains nues) ajoutent leur bonus aux tests de VOL contre l'état de choc (#6, #7, #11)
- Compendium, voies de combat : Entraîné (armes de contact, armes à distance) donne une action à activer « Arme de prédilection », +2 à l'ATC ou à l'ATD
- Compendium, voies de combat : Fin bretteur, Sniper et Disciple donnent une réussite critique sur 18 à 20 ; leurs bonus (critique, DM, BC) passent dans une action à activer selon l'arme utilisée (#12, #13)
- Compendium, voie de l'athlétisme : Sportif amateur ajoute +1 par rang aux tests d'athlétisme en FOR, AGI et CON ; Sportif confirmé, Déterminé et Athlète donnent +2 aux tests de leur discipline sportive (#9, #10)
- Compendium, voie des arts et des artisanats : les quatre talents donnent aussi leur +5 aux tests de pratique, en CHA ou en AGI selon la discipline
- Compendium, voie de la survie : Explorateur, Baroudeur et Guide donnent +5 aux tests de survie (PER) dans leur milieu hostile
- Compendium, voie du crime : Cambrioleur donne +5 en INT pour identifier serrures et coffres et analyser les systèmes de sécurité
- Compendium : les capacités et objets déjà présents sur les personnages et rencontres d'un monde gardent l'ancienne configuration ; il faut les reprendre depuis le compendium pour bénéficier des corrections
- Guide du module : mis à jour pour la 1.0.0 (Réduction des dommages, échelle de santé au-delà de 20, TAI dans les formules, bonus critique des capacités, portée des armes, champs retirés, actions à activer selon l'arme, bonus de test au choix, états infligés, réussites critiques)

# 0.9.4
- Rencontre : l'état « Mort » posé quand toute l'échelle de santé est cochée est retiré dès qu'un échelon est décoché ; l'échelle ne reste plus affichée entièrement cochée (#3, #4)
- Fiches d'objet : les options des listes déroulantes (conditions des actions, type et temps d'action…) sont lisibles sans les survoler (#2)
- Personnage : l'état « Inconscient » posé à 0 PV est retiré dès qu'un échelon de l'échelle de santé est décoché

# 0.9.3
- Echelle de santé : sans statut, les valeurs sont bien alignées verticalement
- Refactoring technique (découpage plus fin) de coc-base.mjs et config/coc2.mjs
- Compendium COC2 Objets : ajout des avantages et désavantages sous forme d'objet de type feature
- Le coût en points d'un trait distinctif n'est plus modifiable quand la fiche est en mode consultation, comme les autres champs ajoutés par le module

# 0.9.2
- Modifications visuelles dont passage au violet de la gamme COC2 (@L'Alchimiste)
- Ajouts sur les objets des icônes issues de Foundry

# 0.9.1
- Correction de la résolution d'une attaque de rencontre qui rendait l'ouverture de la fiche impossible

# 0.9.0
- Première release officielle
- Ajout des compendiums des voies, capacités, équipement

# 0.8.2
- Ajout de l'échelle d'évolution configurable
- Configuration des statuts spécifiques à COC2

# 0.8.1

## Interface

- XP gagnés en séances éditables directement dans l'en-tête de la fiche de personnage, pour le MJ seul et en mode Édition, en complément du bouton « Fin de séance : +1 XP ». Le total de points de capacité affiché (points de la tranche d'âge + XP gagnés) en découle
- Les capacités apprises pendant la phase de création portent un discret repère dans la case de leur rang, dans l'onglet Voies, visible en mode Édition

## Règles

- Coût des capacités : tant que le personnage n'a gagné aucun XP de séance, il est en phase de création et tout rang coûte 1 point. Une fois que les XPs gagnés sont différents de 0, seuls les rangs achetés à partir de ce moment coûtent leur numéro (rang 3 → 3 XP) ; ceux achetés à la création restent à 1 point. Remettre les XP gagnés à 0 retarife donc l'intégralité du personnage au barème de création, ce qui permet de corriger un historique d'achats sans désapprendre puis réapprendre les capacités

# 0.8.0

## Interface

- Identité visuelle propre au module : adoption de la palette « parchemin » — texture de fond sur toute la fiche, bandeau d'en-tête encre et texte sombre dans les deux thèmes Foundry, clair comme sombre
- Cartes de chat lisibles en thème sombre : les accents de la palette parchemin sont des encres quasi-noires, qui servaient de couleur de titre, de bordure et de bouton sur le fond sombre du journal de chat (bouton « Appliquer les dommages », cartes de jet de compétence). Un jeu d'accents sépia clairs leur est substitué dans ce seul thème
- Logo du module affiché dans la fenêtre d'installation de Foundry

## Corrections

- Clés de traduction affichées brutes (`COC2BASE.healthScale.short`, `COC2BASE.combat.bdm`, `COC2BASE.recovery.cg`…) pour les utilisateurs dont le client Foundry est en anglais : le fichier `lang/fr.json` est désormais déclaré sous les langues `fr` et `en`, comme le fait le système `co2`

## Technique

- Imports du point d'entrée alignés sur le mécanisme du système `co2` : un barrel `_module.mjs` par dossier, consommé par des imports de namespace
- Le module expose son API sous `game.modules.get("coc2-base").api` (`models`, `documents`, `applications`, `config`), sur le modèle de `game.system.api`

# 0.7.0

Première version du module : adaptation du système `co2` aux règles de Chroniques Oubliées Contemporain 2e édition.

## Fiche de personnage

- Gestion de l'échelle de santé
- Ajout d'une seconde échelle (conscience) avec libellé de palier, sans statut de token ni entrée dans le HUD
- Gestion des traits distinctifs : compteur et contrôle dans l'onglet Biographie (équilibre, plafond de 5)
- Gestion des tranches d'âge : points de capacité, nombre maximum de voies et rang maximum de voies
- Masquage de tout ce qui est lié à l'ATM et aux PM
- Richesse exprimée en `$` par défaut
- Affichage du BDM (bonus de dommages au contact) et de la CG (capacité de guérison), avec bonus de fiche
- Bouton de repos hebdomadaire : décoche CG échelons de l'échelle de santé
- Protections : marqueur d'encombrement à côté de l'AGI, colonnes RD, Encombrement et Cumulable dans l'inventaire (avec avertissement si l'encombrement n'est pas renseigné, et ligne barrée pour une protection non retenue), et ligne nommant la source du malus dans la fenêtre de test d'AGI
- Retrait du malus d'encombrement affiché sur la DEF : en COC2 la DEF n'est pas concernée
- Retrait des coches de maîtrise des armes, armures et boucliers dans l'inventaire : notion absente de COC2

## Règles

- Adaptation de l'initiative et de la défense
- Protections : RD (réduction de dégâts) et malus d'encombrement fixe, en lieu et place de la DEF d'armure et du plafond d'AGI de Chroniques Oubliées Fantasy — le malus porte sur l'Initiative, l'ATC et les tests d'AGI, jamais sur la valeur d'AGI, la DEF ni l'ATD
- Protections cumulables : case Cumulable sur les armures et les boucliers. Sont retenues la meilleure des protections non cumulables et toutes les protections cumulables (le casque complète l'armure, un second gilet non) ; RD et encombrement se calculent sur ce seul ensemble, et le joueur est averti à l'équipement d'une protection écartée
- Ajout du BDM (= FOR), utilisable dans les formules de dommages sous `@bdm`, et de la CG (= CON + 3)
- Gestion des statuts d'état
- Récupération et DM temporaires : règles propres à Chroniques Oubliées Fantasy, désactivées par le module
- Réussite critique : ajout du bonus critique (BC) de l'arme aux dommages, en lieu et place du doublement des DM de Chroniques Oubliées Fantasy
- Champ BC sur les armes et sur les attaques des créatures, laissé vide pour un calcul automatique (maximum du dé de dommages)
- BC de référence de l'acteur utilisable dans les formules sous `@bc`, pour les capacités qui l'ajoutent hors critique (ex. Attaque déloyale)

## Interface

- Thème visuel COC2
- Adaptation COC2 de la mini-fiche, BDM et CG compris (avec bouton de repos)
- Adaptation COC2 de l'application « Groupe de joueurs », colonnes BDM et CG comprises

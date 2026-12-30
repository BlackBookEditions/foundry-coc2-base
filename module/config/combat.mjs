/*
 * Résolution des dommages COC2 : bonus critique (BC) qui remplace le doublement des dommages de COF2.
 *
 * Le minimum de 1 DM avant la RD (LdR p. 114) n'est plus géré ici : co2 3.0.0 l'applique lui-même dans
 * computeEffectiveDamage (systems/co2/module/helpers/damage-rules.mjs, « Plancher avant RD »).
 */

/**
 * Repère les dés d'une formule de dommages. Une expression régulière plutôt que le parseur de Foundry :
 * la formule stockée sur un item peut contenir @arme.dmg, @rang ou un dé évolutif (d4°), que
 * `new Roll(...)` refuserait tant que ces valeurs ne sont pas résolues.
 */
const DICE_TERM_REGEX = /(\d*)[dD](\d+)/g

/**
 * Bonus critique déduit d'une formule de dommages : somme des résultats maximum de ses dés.
 * Les termes fixes (bonus de FOR/BDM, bonus d'arme) sont exclus, conformément au livre de règles :
 * le BC ne dépend que du dé de dommages. 1d8 → 8, 2d6 → 12, 1d4 (mains nues) → 4.
 * @param {string} formula La formule de dommages
 * @returns {number} Le bonus critique, 0 si la formule ne contient aucun dé
 */
export function computeAutoCriticalBonus(formula) {
  if (!formula) return 0
  let total = 0
  for (const [, number, faces] of String(formula).matchAll(DICE_TERM_REGEX)) {
    total += (parseInt(number) || 1) * (parseInt(faces) || 0)
  }
  return total
}

/**
 * Bonus critique effectif d'une attaque : la valeur saisie sur l'item si elle est renseignée, sinon
 * le calcul automatique à partir de la formule de dommages, plus les modificateurs de BC de l'acteur
 * pour le type d'action (cf. CRITICAL_BONUS_TARGETS). Un BC saisi à 0 désigne une arme qui n'en a pas : les
 * explosifs, boulets de canon et missiles n'infligent pas de bonus critique (LdR p. 89 et 94), et les
 * modificateurs de l'acteur (Sniper) ne leur en donnent pas non plus.
 * Le champ n'existe que sur les armes et les attaques (cf. COC2EquipmentData et COC2AttackData) ;
 * toute autre source de dommages (capacité, mains nues) retombe sur le calcul automatique.
 * @param {COItem} item L'item à l'origine de l'attaque
 * @param {string} damageFormula La formule de dommages de base, dés intacts
 * @param {string} [actionType] Type de l'action (melee, ranged), qui choisit les modificateurs de BC
 * @returns {number} Le bonus critique à ajouter aux dommages
 */
export function getCriticalBonus(item, damageFormula, actionType) {
  const declared = item?.system?.criticalBonus
  // BC saisi à 0 : arme sans bonus critique (armes à aire d'effet, LdR p. 89 et 94), modificateurs compris
  if (declared === 0) return 0
  const base = Number.isFinite(declared) ? declared : computeAutoCriticalBonus(damageFormula)
  return base + getCriticalBonusModifiers(item?.actor, actionType)
}

/**
 * Cibles de modificateur de combat qui augmentent le bonus critique, l'une au contact, l'autre à distance (#14) :
 * Fin bretteur ajoute son AGI au BC des armes de contact, Sniper sa PER au BC des armes à distance.
 * Injectées dans game.system.CONST.MODIFIERS_TARGET au hook init (cf. system-patch.mjs).
 */
export const CRITICAL_BONUS_TARGETS = {
  critBonusMelee: { id: "critBonusMelee", label: "COC2BASE.modifier.critBonusMelee", subtype: "combat" },
  critBonusRanged: { id: "critBonusRanged", label: "COC2BASE.modifier.critBonusRanged", subtype: "combat" },
}

/** Cible de modificateur du BC selon le type d'action (melee, ranged) ; aucune pour les autres types. */
const CRITICAL_BONUS_TARGET_BY_ACTION_TYPE = { melee: "critBonusMelee", ranged: "critBonusRanged" }

/**
 * Total des modificateurs de BC de l'acteur pour un type d'action. Les modificateurs temporaires ou activables
 * ne comptent que lorsqu'ils sont actifs, comme tous les modificateurs de combat du système.
 * @param {COActor} actor      L'acteur qui attaque
 * @param {string} actionType  Type de l'action : melee ou ranged
 * @returns {number} Le bonus à ajouter au BC de l'arme, 0 sans acteur ni modificateur
 */
export function getCriticalBonusModifiers(actor, actionType) {
  const target = CRITICAL_BONUS_TARGET_BY_ACTION_TYPE[actionType]
  if (!actor || !target) return 0
  return actor.system.computeTotalModifiersByTarget(actor.system.combatModifiers, target).total ?? 0
}

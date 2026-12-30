import { checkboxField, numberField } from "../helpers/form-fields.mjs"
import { computeAutoCriticalBonus } from "../config/combat.mjs"
import { FEATURE_SUBTYPES_COC2, getRangeCategory } from "../config/items.mjs"
import { REMOVED_STATUS_IDS } from "../config/statuses.mjs"

/*
 * Adaptation des fiches d'item du système co2 aux règles COC2, par retouche du DOM au rendu.
 *
 * Les fiches co2 (trait, voie, profil, équipement, attaque) ne sont pas surchargées : on évite ainsi de
 * dupliquer leurs templates pour trois champs. Deux opérations reviennent partout :
 *  - masquer un champ système sans objet en COC2 — son groupe de formulaire est retiré, mais le champ
 *    reste valide côté schéma et la valeur éventuellement stockée est conservée, simplement plus éditable ;
 *  - injecter un champ COC2 absent des templates du système, derrière une garde anti-doublon, la fiche
 *    pouvant être rendue partiellement.
 *
 * Un seul handler par fiche : les gardes de sous-type sont internes, dans l'ordre historique des
 * retouches.
 */

/**
 * Retire de la liste déroulante des sous-types d'une fiche d'item les options sans équivalent COC2.
 * L'option est conservée si l'item porte déjà ce sous-type (item hérité de COF2), afin que la valeur affichée
 * reste celle de l'item et ne soit pas remplacée en silence à la première sauvegarde.
 * @param {HTMLElement} element   Élément racine de la fiche
 * @param {Item} item             Item affiché
 * @param {string[]} removedIds   Ids des sous-types à masquer
 */
function removeSubtypeOptions(element, item, removedIds) {
  const select = element.querySelector('select[name="system.subtype"]')
  if (!select) return

  for (const id of removedIds) {
    if (id === item.system.subtype) continue
    select.querySelector(`option[value="${id}"]`)?.remove()
  }
}

/**
 * Construit le groupe de formulaire du bonus critique, commun à la fiche d'arme et à la fiche d'attaque.
 * Le champ est nullable : laissé vide, il affiche en indication (placeholder) la valeur déduite du dé de
 * dommages, qui est celle réellement utilisée en jeu.
 * @param {number|null} value La valeur saisie sur l'item
 * @param {string} damageFormula La formule de dommages de référence, pour l'indication de valeur automatique
 * @param {boolean} locked Vrai si la fiche est verrouillée
 * @returns {string} Le fragment HTML à injecter
 */
function criticalBonusFormGroup(value, damageFormula, locked) {
  const auto = computeAutoCriticalBonus(damageFormula)
  return numberField({
    cssClass: "coc2-critical-bonus",
    label: game.i18n.localize("COC2BASE.equipment.bcShort"),
    tooltip: game.i18n.format("COC2BASE.equipment.bcTooltip", { auto }),
    name: "system.criticalBonus",
    value,
    placeholder: auto,
    locked,
  })
}

/**
 * Fiche de trait :
 *  - sous-types sans équivalent COC2 (peuple) retirés de la liste déroulante ;
 *  - coût en points des traits distinctifs (avantages/désavantages), champ injecté et stocké en flag.
 */
export function onRenderFeatureSheet(application, element, context, options) {
  const item = application.document

  removeSubtypeOptions(element, item, CONFIG.COC2BASE.removedFeatureSubtypeIds)

  if (![FEATURE_SUBTYPES_COC2.avantage.id, FEATURE_SUBTYPES_COC2.desavantage.id].includes(item.system.subtype)) return

  const select = element.querySelector('select[name="system.subtype"]')
  if (!select || element.querySelector(".coc2-points")) return

  const html = numberField({
    cssClass: "coc2-points",
    label: game.i18n.localize("COC2BASE.feature.points"),
    name: "flags.coc2-base.points",
    value: item.getFlag("coc2-base", "points") ?? 1,
    locked: context.locked,
  })
  const group = select.closest(".form-group") ?? select
  group.insertAdjacentHTML("afterend", html)
}

/**
 * Fiche de voie :
 *  - sous-types sans équivalent COC2 (peuple) retirés de la liste déroulante ;
 *  - `system.maxDefenseArmor` masqué (cf. onRenderProfileSheet).
 */
export function onRenderPathSheet(application, element, context, options) {
  removeSubtypeOptions(element, application.document, CONFIG.COC2BASE.removedPathSubtypeIds)

  // Idempotent : null après la première suppression (la fiche peut être rendue partiellement)
  element.querySelector('[name="system.maxDefenseArmor"]')?.closest(".form-group")?.remove()
}

/**
 * Fiche de profil : `system.maxDefenseArmor` masqué.
 *
 * Défense max de l'armure : plafond de Défense d'armure avant surcoût en PM lors du lancement d'un sort
 * (profils hybrides COF2, cf. COActor#getManaCostFromArmor) — notion de magie/PM absente de COC2.
 */
export function onRenderProfileSheet(application, element, context, options) {
  element.querySelector('[name="system.maxDefenseArmor"]')?.closest(".form-group")?.remove()
}

/**
 * Protections COC2 (armure/bouclier) : `system.defense` porte désormais la RD (réduction de dégâts) et non
 * la DEF, on le relabellise ; `system.magicalDefense` (notion COF2/magie absente de COC2) est masqué ;
 * l'encombrement et la case Cumulable (ajoutés par COC2EquipmentData) sont injectés.
 */
function applyProtectionFields(element, item, context) {
  const defense = element.querySelector('[name="system.defense"]')
  if (!defense) return
  const defenseGroup = defense.closest(".form-group") ?? defense

  // Relabelliser Défense → RD (idempotent). Comme l'encombrement et la case Cumulable, le libellé est
  // réduit à son sigle et l'explication portée en infobulle, pour ne pas déséquilibrer la mise en page.
  const defenseLabel = defenseGroup.querySelector?.("label")
  if (defenseLabel) {
    defenseLabel.textContent = game.i18n.localize("COC2BASE.equipment.rdShort")
    defenseLabel.dataset.tooltip = game.i18n.localize("COC2BASE.equipment.rdTooltip")
  }

  // Masquer la défense magique (idempotent : null après première suppression)
  element.querySelector('[name="system.magicalDefense"]')?.closest(".form-group")?.remove()

  // Injecter l'encombrement et la case Cumulable, d'un bloc (garde anti-doublon commune)
  if (element.querySelector(".coc2-encumbrance")) return
  const html =
    numberField({
      cssClass: "coc2-encumbrance",
      label: game.i18n.localize("COC2BASE.equipment.encumbrance"),
      tooltip: game.i18n.localize("COC2BASE.equipment.encumbranceHint"),
      name: "system.encumbrance",
      value: item.system.encumbrance ?? 0,
      locked: context.locked,
    }) +
    "\n  " +
    checkboxField({
      cssClass: "coc2-cumulative",
      label: game.i18n.localize("COC2BASE.equipment.cumulative"),
      tooltip: game.i18n.localize("COC2BASE.equipment.cumulativeHint"),
      name: "system.cumulative",
      checked: item.system.cumulative,
      locked: context.locked,
    })
  defenseGroup.insertAdjacentHTML("afterend", html)
}

/**
 * Bonus critique des armes : en COC2 une réussite critique n'ajoute plus le double des DM mais le BC de
 * l'arme. Champ injecté sous le type de dommages de la fiche d'équipement co2.
 */
function applyWeaponCriticalBonus(element, item, context) {
  // Garde anti-doublon : la fiche peut être rendue partiellement
  if (element.querySelector(".coc2-critical-bonus")) return

  const damageType = element.querySelector('[name="system.damagetype"]')
  if (!damageType) return
  const anchor = damageType.closest(".form-group") ?? damageType
  anchor.insertAdjacentHTML("afterend", criticalBonusFormGroup(item.system.criticalBonus, item.system.damage, context.locked))
}

/**
 * Portée des armes et des attaques à distance (#5) : la valeur et l'unité de co2 sont remplacées par la liste
 * des portées relatives du livre (Au contact, Courte… Très longue). L'option retenue écrit la borne haute de la
 * classe en mètres dans system.range.value, l'unité « m » et le nom de la classe dans system.range.details,
 * comme le compendium. Une valeur saisie à la main (30 m) reste stockée telle quelle tant qu'on ne change pas
 * de classe : l'option de sa classe porte sa valeur exacte, pour que la soumission du formulaire ne la réécrive pas.
 */
function applyRangeSelect(element, item) {
  // Désactivable par un module d'univers (cth-base : portées chiffrées en mètres) : CONFIG.COC2BASE.rangeCategories = null
  const categories = CONFIG.COC2BASE.rangeCategories
  if (!categories?.length) return
  const valueInput = element.querySelector('input[name="system.range.value"]')
  if (!valueInput) return
  const unitInput = element.querySelector('[name="system.range.unit"]')
  const source = item._source.system.range ?? {}
  const current = getRangeCategory(source.value, categories)
  const locked = valueInput.disabled || valueInput.readOnly

  const select = document.createElement("select")
  select.name = "system.range.value"
  select.disabled = locked
  select.dataset.tooltip = game.i18n.localize("COC2BASE.range.hint")
  select.add(new Option(game.i18n.localize("COC2BASE.range.none"), "", false, current === null))
  for (const category of categories) {
    const value = category === current ? source.value : category.max
    const label = `${game.i18n.localize(category.label)} (${category.distance})`
    const option = new Option(label, String(value), false, category === current)
    option.dataset.details = game.i18n.localize(category.label)
    select.add(option)
  }

  // Unité et nom de la classe, suivis par la liste. Une unité déjà saisie autre que « m » est conservée.
  const unit = Object.assign(document.createElement("input"), { type: "hidden", name: "system.range.unit", value: source.unit || "m" })
  const details = Object.assign(document.createElement("input"), { type: "hidden", name: "system.range.details", value: current ? game.i18n.localize(current.label) : "" })
  unit.disabled = details.disabled = locked
  // Avant la soumission du formulaire, déclenchée par le même évènement remonté jusqu'à lui
  select.addEventListener("change", () => {
    details.value = select.selectedOptions[0]?.dataset.details ?? ""
  })

  valueInput.replaceWith(select)
  unitInput?.remove()
  select.after(unit, details)
}

/**
 * Champs à liste de choix vides en COC2 : « Qualités » (qualités de dommages, toutes masquées par
 * config/system-patch.mjs#hideDamageTraits) et « Spécial » (mots-clés d'équipement, que co2 ne définit pas).
 * Le groupe est retiré tant qu'il n'y a rien à choisir ; il reste affiché si l'objet porte déjà une valeur
 * (objet importé de COF2) ou si un module d'univers rétablit des choix (cth-base).
 */
function removeEmptyChoiceFields(element, item) {
  const fields = [
    { name: "system.damageQualities", choices: game.system.CONST.DAMAGE_QUALITIES, values: item.system.damageQualities },
    { name: "system.tags", choices: game.system.CONST.EQUIPMENT_TAGS, values: item.system.tags },
  ]
  for (const { name, choices, values } of fields) {
    if (Object.keys(choices ?? {}).length > 0 || (values?.size ?? values?.length ?? 0) > 0) continue
    element.querySelector(`[name="${name}"]`)?.closest(".form-group")?.remove()
  }
}

/**
 * Poids et rareté : le livre COC2 ne connaît ni poids des objets, ni capacité de charge (l'encombrement est un
 * malus d'armure, champ à part), ni rareté ; co2 se contente de les afficher. Les deux groupes sont retirés des
 * fiches d'équipement et de contenant (la rareté n'existe que sur l'équipement), la valeur stockée est
 * conservée. Le cadre « Poids et Valeur » ne garde que le prix et devient « Valeur ».
 */
function removeWeightAndRarity(element) {
  element.querySelector('[name="system.weight.value"]')?.closest(".form-group")?.remove()
  element.querySelector('[name="system.rarity"]')?.closest(".form-group")?.remove()
  const legend = element.querySelector("fieldset.PoidsValeur > legend")
  if (legend) legend.textContent = game.i18n.localize("COC2BASE.equipment.value")
}

/**
 * Fiche de contenant : poids masqué, comme sur l'équipement.
 */
export function onRenderContainerSheet(application, element) {
  removeWeightAndRarity(element)
}

/**
 * Fiche d'équipement : les retouches COC2, dans leur ordre historique. Chacune est isolée dans sa
 * propre fonction pour qu'une sortie anticipée (champ absent, injection déjà faite) n'empêche pas les
 * suivantes de s'appliquer — c'était le comportement des trois hooks distincts d'origine.
 */
export function onRenderEquipmentSheet(application, element, context, options) {
  const item = application.document

  removeWeightAndRarity(element)

  if (["armor", "shield"].includes(item.system.subtype)) applyProtectionFields(element, item, context)

  // Catégorie martiale : la formation martiale COF2 (arme/armure/bouclier restreints par profil) est
  // neutralisée en COC2 (cf. COC2Actor#isTrainedWith*, qui renvoie toujours true). Idempotent.
  if (["weapon", "armor", "shield"].includes(item.system.subtype)) {
    element.querySelector('[name="system.martialCategory"]')?.closest(".form-group")?.remove()
  }

  if (item.system.subtype === "weapon") {
    removeEmptyChoiceFields(element, item)
    applyWeaponCriticalBonus(element, item, context)
    applyRangeSelect(element, item)
  }
}

/**
 * Fiche d'attaque : bonus critique des attaques naturelles des créatures. Les fiches techniques précisent
 * leur propre BC (ex. griffes 1d8+7, BC +8), valeur qui ne se déduit pas toujours du dé de dommages.
 */
export function onRenderAttackSheet(application, element, context, options) {
  const item = application.document
  applyRangeSelect(element, item)
  if (element.querySelector(".coc2-critical-bonus")) return

  const properties = element.querySelector("fieldset.properties")
  if (!properties) return
  properties.insertAdjacentHTML("beforeend", criticalBonusFormGroup(item.system.criticalBonus, item.system.displayValues.damage, context.locked))
}

/**
 * Toutes les fiches d'item : la liste « Inflige le(s) statut(s) » des effets supplémentaires ne propose plus
 * les états de COF2 absents du livre COC2 (Affaibli, Étourdi, Invalide, Paralysé) (#18). Comme pour les
 * sous-types, un état déjà choisi sur l'item reste affiché, pour que la valeur ne disparaisse pas en silence.
 * La liste est ensuite triée par libellé, « Autre » en dernier : les états COC2 ajoutés à la fin de la liste
 * du système (config/statuses.mjs#addResolverStatuses) s'y rangent à leur place alphabétique.
 * Le multi-select de Foundry déplace ses <option> dans sa liste déroulante interne : on les y retouche.
 */
export function onRenderItemSheet(application, element, context, options) {
  // Sous-types de modificateur résistance / immunité / vulnérabilité, sans objet en COC2 (sauf déjà choisis)
  const hiddenSubtypes = Object.values(CONFIG.COC2BASE.hiddenDamageTraitModes ?? {})
  for (const select of element.querySelectorAll('select[name$=".subtype"]')) {
    if (!select.closest(".modifier")) continue
    for (const option of [...select.options]) {
      if (hiddenSubtypes.includes(option.value) && !option.selected) option.remove()
    }
  }

  const removedIds = CONFIG.COC2BASE.removedStatusIds ?? REMOVED_STATUS_IDS
  for (const multiSelect of element.querySelectorAll('multi-select[name$=".additionalEffect.statuses"]')) {
    const selected = multiSelect.value ?? []
    for (const id of removedIds) {
      if (selected.includes(id)) continue
      multiSelect.querySelector(`option[value="${id}"]`)?.remove()
    }
    sortStatusOptions(multiSelect)
  }
}

/**
 * Trie par libellé les options d'une liste de statuts, l'option « Autre » (other) restant en dernier.
 * L'option vide de tête, ajoutée par le multi-select, reste en tête.
 * @param {HTMLElement} multiSelect Élément multi-select de la liste des statuts
 */
function sortStatusOptions(multiSelect) {
  const options = [...multiSelect.querySelectorAll("option")].filter((option) => option.value)
  if (options.length < 2) return
  const parent = options[0].parentElement
  const rank = (option) => (option.value === "other" ? 1 : 0)
  options.sort((a, b) => rank(a) - rank(b) || a.textContent.localeCompare(b.textContent, game.i18n.lang))
  parent.append(...options)
}

/**
 * Fenêtre des défenses (résistances, immunités, vulnérabilités) : co2 y ajoute toujours une section « Qualités
 * d'attaque ». Quand toutes les qualités sont masquées (config/system-patch.mjs#hideDamageTraits), elle ne
 * contient plus que des exceptions sans objet : on la retire. Rien n'y étant saisi, l'enregistrement n'en souffre pas.
 */
export function onRenderDamageTraitsDialog(application, element) {
  if (Object.keys(game.system.CONST.DAMAGE_QUALITIES).length > 0) return
  element.querySelector('fieldset[data-section="qualities"]')?.remove()
}

/**
 * Fiche de rencontre : co2 affiche la portée d'une attaque en mètres, « (50 m) », dans la liste des attaques.
 * On y substitue le nom de la classe de portée, la distance passant en infobulle (#5).
 */
export function onRenderEncounterSheet(application, element) {
  const categories = CONFIG.COC2BASE.rangeCategories
  if (!categories?.length) return
  const actor = application.document
  for (const row of element.querySelectorAll("li.attack[data-item-id]")) {
    const attack = actor.items.get(row.dataset.itemId)
    if (!attack?.system.hasRange) continue
    const category = getRangeCategory(attack.system.range.value, categories)
    const title = row.querySelector(".attack-name")
    if (!category || !title) continue
    const text = `(${attack.system.range.value} ${attack.system.range.unit ?? ""})`
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const index = node.textContent.indexOf(text)
      if (index < 0) continue
      const label = Object.assign(document.createElement("span"), { className: "coc2-range", textContent: `(${game.i18n.localize(category.label)})` })
      label.dataset.tooltip = `${attack.system.range.value} ${attack.system.range.unit ?? ""}`.trim()
      const rest = node.splitText(index)
      rest.textContent = rest.textContent.slice(text.length)
      rest.before(label)
      break
    }
  }
}

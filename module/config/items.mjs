/*
 * Sous-types d'items COC2 : ceux que le module ajoute au système (domaines, traits distinctifs) et ceux
 * qu'il masque dans les listes déroulantes faute d'équivalent COC2.
 *
 * Le retrait effectif des options se fait au rendu des fiches, cf. module/hooks/item-sheets.mjs.
 */

/**
 * Sous-types de features COC2, ajoutés à SYSTEM.FEATURE_SUBTYPE :
 * domaines professionnels/extra-professionnels (remplacent peuples et profils)
 * et traits distinctifs (avantages/désavantages)
 */
export const FEATURE_SUBTYPES_COC2 = {
  domainePro: {
    id: "domainePro",
    label: "COC2BASE.feature.subtypes.domainePro",
  },
  domaineExtraPro: {
    id: "domaineExtraPro",
    label: "COC2BASE.feature.subtypes.domaineExtraPro",
  },
  avantage: {
    id: "avantage",
    label: "COC2BASE.feature.subtypes.avantage",
  },
  desavantage: {
    id: "desavantage",
    label: "COC2BASE.feature.subtypes.desavantage",
  },
}

/**
 * Sous-types de traits de COF2 sans équivalent dans le livre de règles COC2 : ils sont retirés de la liste
 * déroulante de la fiche de trait au rendu, et non de SYSTEM.FEATURE_SUBTYPE (que le système déréférence
 * directement, cf. COActor#peoples).
 */
export const REMOVED_FEATURE_SUBTYPE_IDS = ["people"]

/**
 * Sous-types de voies de COF2 sans équivalent dans le livre de règles COC2 : même retrait au rendu que pour
 * les traits. SYSTEM.PATH_TYPES reste intact, le système le déréférence (cf. PathData#displayRank) et
 * s'en sert comme liste de valeurs valides du champ subtype des voies.
 */
export const REMOVED_PATH_SUBTYPE_IDS = ["people"]

/**
 * Portées relatives des armes COC2 (LdR p. 94-96) : le livre ne chiffre pas la portée d'une arme, il la classe
 * (Courte, Moyenne…) et donne pour chaque classe une distance indicative. Le champ range de co2 reste un nombre
 * suivi d'une unité : on y stocke la borne haute de la classe en mètres (cf. le compendium), ce qui garde
 * hasRange et l'affichage de co2 fonctionnels ; les fiches proposent la classe et l'affichent par son nom.
 * Ordre croissant : getRangeCategory s'appuie dessus.
 */
export const RANGE_CATEGORIES = [
  { id: "contact", label: "COC2BASE.range.contact", max: 0, distance: "0 m" },
  { id: "short", label: "COC2BASE.range.short", max: 50, distance: "1-50 m" },
  { id: "medium", label: "COC2BASE.range.medium", max: 100, distance: "51-100 m" },
  { id: "long", label: "COC2BASE.range.long", max: 200, distance: "101-200 m" },
  { id: "veryLong", label: "COC2BASE.range.veryLong", max: 400, distance: "201-400 m" },
]

/**
 * Classe de portée d'une distance en mètres : la première dont la borne haute la contient, la plus longue
 * au-delà de 400 m. Une valeur saisie à la main (30 m) se range ainsi dans sa classe (Courte).
 * @param {number|null|undefined} value Portée en mètres
 * @param {object[]} [categories=RANGE_CATEGORIES] Classes de portée, par ordre croissant
 * @returns {object|null} Entrée de categories, null sans portée saisie ou sans classes
 */
export function getRangeCategory(value, categories = RANGE_CATEGORIES) {
  if (!categories?.length) return null
  if (value === null || value === undefined || value === "" || Number.isNaN(Number(value))) return null
  const meters = Math.max(0, Number(value))
  return categories.find((category) => meters <= category.max) ?? categories.at(-1)
}

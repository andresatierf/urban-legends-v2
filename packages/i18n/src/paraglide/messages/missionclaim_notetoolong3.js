/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ max: NonNullable<unknown> }} Missionclaim_Notetoolong3Inputs */

const en_missionclaim_notetoolong3 = /** @type {(inputs: Missionclaim_Notetoolong3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Keep the note to ${i?.max} characters.`)
};

const pt_missionclaim_notetoolong3 = /** @type {(inputs: Missionclaim_Notetoolong3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A nota pode ter no máximo ${i?.max} caracteres.`)
};

/**
* | output |
* | --- |
* | "Keep the note to {max} characters." |
*
* @param {Missionclaim_Notetoolong3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_notetoolong3 = /** @type {((inputs: Missionclaim_Notetoolong3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Notetoolong3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_notetoolong3(inputs)
	return en_missionclaim_notetoolong3(inputs)
});
export { missionclaim_notetoolong3 as "missionClaim.noteTooLong" }
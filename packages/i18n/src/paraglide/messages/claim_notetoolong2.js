/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ max: NonNullable<unknown> }} Claim_Notetoolong2Inputs */

const en_claim_notetoolong2 = /** @type {(inputs: Claim_Notetoolong2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Keep the note to ${i?.max} characters.`)
};

const pt_claim_notetoolong2 = /** @type {(inputs: Claim_Notetoolong2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A nota pode ter até ${i?.max} caracteres.`)
};

/**
* | output |
* | --- |
* | "Keep the note to {max} characters." |
*
* @param {Claim_Notetoolong2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_notetoolong2 = /** @type {((inputs: Claim_Notetoolong2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Notetoolong2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_notetoolong2(inputs)
	return en_claim_notetoolong2(inputs)
});
export { claim_notetoolong2 as "claim.noteTooLong" }
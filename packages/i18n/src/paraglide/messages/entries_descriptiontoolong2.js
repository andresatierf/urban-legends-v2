/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ max: NonNullable<unknown> }} Entries_Descriptiontoolong2Inputs */

const en_entries_descriptiontoolong2 = /** @type {(inputs: Entries_Descriptiontoolong2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Keep the description to ${i?.max} characters.`)
};

const pt_entries_descriptiontoolong2 = /** @type {(inputs: Entries_Descriptiontoolong2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A descrição pode ter até ${i?.max} caracteres.`)
};

/**
* | output |
* | --- |
* | "Keep the description to {max} characters." |
*
* @param {Entries_Descriptiontoolong2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_descriptiontoolong2 = /** @type {((inputs: Entries_Descriptiontoolong2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Descriptiontoolong2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_descriptiontoolong2(inputs)
	return en_entries_descriptiontoolong2(inputs)
});
export { entries_descriptiontoolong2 as "entries.descriptionTooLong" }
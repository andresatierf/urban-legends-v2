/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ max: NonNullable<unknown> }} Entry_Descriptiontoolong2Inputs */

const en_entry_descriptiontoolong2 = /** @type {(inputs: Entry_Descriptiontoolong2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Keep the description to ${i?.max} characters.`)
};

const pt_entry_descriptiontoolong2 = /** @type {(inputs: Entry_Descriptiontoolong2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A descrição pode ter até ${i?.max} caracteres.`)
};

/**
* | output |
* | --- |
* | "Keep the description to {max} characters." |
*
* @param {Entry_Descriptiontoolong2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_descriptiontoolong2 = /** @type {((inputs: Entry_Descriptiontoolong2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Descriptiontoolong2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_descriptiontoolong2(inputs)
	return en_entry_descriptiontoolong2(inputs)
});
export { entry_descriptiontoolong2 as "entry.descriptionTooLong" }
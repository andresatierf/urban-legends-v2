/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Descriptionfact1Inputs */

const en_entry_descriptionfact1 = /** @type {(inputs: Entry_Descriptionfact1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Description`)
};

const pt_entry_descriptionfact1 = /** @type {(inputs: Entry_Descriptionfact1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Descrição`)
};

/**
* | output |
* | --- |
* | "Description" |
*
* @param {Entry_Descriptionfact1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_descriptionfact1 = /** @type {((inputs?: Entry_Descriptionfact1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Descriptionfact1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_descriptionfact1(inputs)
	return en_entry_descriptionfact1(inputs)
});
export { entry_descriptionfact1 as "entry.descriptionFact" }
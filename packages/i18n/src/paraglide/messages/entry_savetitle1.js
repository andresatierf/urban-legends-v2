/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Savetitle1Inputs */

const en_entry_savetitle1 = /** @type {(inputs: Entry_Savetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save changes to this entry?`)
};

const pt_entry_savetitle1 = /** @type {(inputs: Entry_Savetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guardar as alterações a este registo?`)
};

/**
* | output |
* | --- |
* | "Save changes to this entry?" |
*
* @param {Entry_Savetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_savetitle1 = /** @type {((inputs?: Entry_Savetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Savetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_savetitle1(inputs)
	return en_entry_savetitle1(inputs)
});
export { entry_savetitle1 as "entry.saveTitle" }
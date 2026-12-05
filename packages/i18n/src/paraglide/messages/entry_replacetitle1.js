/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Replacetitle1Inputs */

const en_entry_replacetitle1 = /** @type {(inputs: Entry_Replacetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Replace your evidence`)
};

const pt_entry_replacetitle1 = /** @type {(inputs: Entry_Replacetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Substitui as tuas provas`)
};

/**
* | output |
* | --- |
* | "Replace your evidence" |
*
* @param {Entry_Replacetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_replacetitle1 = /** @type {((inputs?: Entry_Replacetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Replacetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_replacetitle1(inputs)
	return en_entry_replacetitle1(inputs)
});
export { entry_replacetitle1 as "entry.replaceTitle" }
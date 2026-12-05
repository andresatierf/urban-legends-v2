/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Replacetitle1Inputs */

const en_entries_replacetitle1 = /** @type {(inputs: Entries_Replacetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Replace your evidence`)
};

const pt_entries_replacetitle1 = /** @type {(inputs: Entries_Replacetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Substitui as tuas provas`)
};

/**
* | output |
* | --- |
* | "Replace your evidence" |
*
* @param {Entries_Replacetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_replacetitle1 = /** @type {((inputs?: Entries_Replacetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Replacetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_replacetitle1(inputs)
	return en_entries_replacetitle1(inputs)
});
export { entries_replacetitle1 as "entries.replaceTitle" }
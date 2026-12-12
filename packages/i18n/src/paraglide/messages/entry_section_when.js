/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Section_WhenInputs */

const en_entry_section_when = /** @type {(inputs: Entry_Section_WhenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`When`)
};

const pt_entry_section_when = /** @type {(inputs: Entry_Section_WhenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quando`)
};

/**
* | output |
* | --- |
* | "When" |
*
* @param {Entry_Section_WhenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_section_when = /** @type {((inputs?: Entry_Section_WhenInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Section_WhenInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_section_when(inputs)
	return en_entry_section_when(inputs)
});
export { entry_section_when as "entry.section.when" }
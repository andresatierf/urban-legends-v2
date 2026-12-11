/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Section_WhoInputs */

const en_entry_section_who = /** @type {(inputs: Entry_Section_WhoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Who`)
};

const pt_entry_section_who = /** @type {(inputs: Entry_Section_WhoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quem`)
};

/**
* | output |
* | --- |
* | "Who" |
*
* @param {Entry_Section_WhoInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_section_who = /** @type {((inputs?: Entry_Section_WhoInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Section_WhoInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_section_who(inputs)
	return en_entry_section_who(inputs)
});
export { entry_section_who as "entry.section.who" }
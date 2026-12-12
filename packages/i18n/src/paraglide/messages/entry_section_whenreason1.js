/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Section_Whenreason1Inputs */

const en_entry_section_whenreason1 = /** @type {(inputs: Entry_Section_Whenreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`When it happened, in the Competition's time.`)
};

const pt_entry_section_whenreason1 = /** @type {(inputs: Entry_Section_Whenreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quando aconteceu, na hora da Competição.`)
};

/**
* | output |
* | --- |
* | "When it happened, in the Competition's time." |
*
* @param {Entry_Section_Whenreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_section_whenreason1 = /** @type {((inputs?: Entry_Section_Whenreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Section_Whenreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_section_whenreason1(inputs)
	return en_entry_section_whenreason1(inputs)
});
export { entry_section_whenreason1 as "entry.section.whenReason" }
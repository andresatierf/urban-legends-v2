/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Section_Whatreason1Inputs */

const en_entry_section_whatreason1 = /** @type {(inputs: Entry_Section_Whatreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The Tier sets the points.`)
};

const pt_entry_section_whatreason1 = /** @type {(inputs: Entry_Section_Whatreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O Escalão define os pontos.`)
};

/**
* | output |
* | --- |
* | "The Tier sets the points." |
*
* @param {Entry_Section_Whatreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_section_whatreason1 = /** @type {((inputs?: Entry_Section_Whatreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Section_Whatreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_section_whatreason1(inputs)
	return en_entry_section_whatreason1(inputs)
});
export { entry_section_whatreason1 as "entry.section.whatReason" }
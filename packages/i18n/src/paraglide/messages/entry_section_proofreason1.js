/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Section_Proofreason1Inputs */

const en_entry_section_proofreason1 = /** @type {(inputs: Entry_Section_Proofreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your own part. Others add theirs later.`)
};

const pt_entry_section_proofreason1 = /** @type {(inputs: Entry_Section_Proofreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua parte. Os outros adicionam a sua depois.`)
};

/**
* | output |
* | --- |
* | "Your own part. Others add theirs later." |
*
* @param {Entry_Section_Proofreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_section_proofreason1 = /** @type {((inputs?: Entry_Section_Proofreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Section_Proofreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_section_proofreason1(inputs)
	return en_entry_section_proofreason1(inputs)
});
export { entry_section_proofreason1 as "entry.section.proofReason" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Evidencehint1Inputs */

const en_entry_evidencehint1 = /** @type {(inputs: Entry_Evidencehint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`JPEG, PNG or WebP, up to 10 MB each.`)
};

const pt_entry_evidencehint1 = /** @type {(inputs: Entry_Evidencehint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`JPEG, PNG ou WebP, até 10 MB cada.`)
};

/**
* | output |
* | --- |
* | "JPEG, PNG or WebP, up to 10 MB each." |
*
* @param {Entry_Evidencehint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_evidencehint1 = /** @type {((inputs?: Entry_Evidencehint1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Evidencehint1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_evidencehint1(inputs)
	return en_entry_evidencehint1(inputs)
});
export { entry_evidencehint1 as "entry.evidenceHint" }
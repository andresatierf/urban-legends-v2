/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Evidencehint1Inputs */

const en_entries_evidencehint1 = /** @type {(inputs: Entries_Evidencehint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`JPEG, PNG or WebP, up to 10 MB each.`)
};

const pt_entries_evidencehint1 = /** @type {(inputs: Entries_Evidencehint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`JPEG, PNG ou WebP, até 10 MB cada.`)
};

/**
* | output |
* | --- |
* | "JPEG, PNG or WebP, up to 10 MB each." |
*
* @param {Entries_Evidencehint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_evidencehint1 = /** @type {((inputs?: Entries_Evidencehint1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Evidencehint1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_evidencehint1(inputs)
	return en_entries_evidencehint1(inputs)
});
export { entries_evidencehint1 as "entries.evidenceHint" }
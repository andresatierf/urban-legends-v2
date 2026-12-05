/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_EvidenceInputs */

const en_entry_evidence = /** @type {(inputs: Entry_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Evidence`)
};

const pt_entry_evidence = /** @type {(inputs: Entry_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Prova`)
};

/**
* | output |
* | --- |
* | "Evidence" |
*
* @param {Entry_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_evidence = /** @type {((inputs?: Entry_EvidenceInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_EvidenceInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_evidence(inputs)
	return en_entry_evidence(inputs)
});
export { entry_evidence as "entry.evidence" }
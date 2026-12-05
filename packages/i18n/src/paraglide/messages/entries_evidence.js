/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_EvidenceInputs */

const en_entries_evidence = /** @type {(inputs: Entries_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your evidence`)
};

const pt_entries_evidence = /** @type {(inputs: Entries_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As tuas provas`)
};

/**
* | output |
* | --- |
* | "Your evidence" |
*
* @param {Entries_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_evidence = /** @type {((inputs?: Entries_EvidenceInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_EvidenceInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_evidence(inputs)
	return en_entries_evidence(inputs)
});
export { entries_evidence as "entries.evidence" }
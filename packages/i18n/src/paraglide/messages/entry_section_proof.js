/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Section_ProofInputs */

const en_entry_section_proof = /** @type {(inputs: Entry_Section_ProofInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Proof`)
};

const pt_entry_section_proof = /** @type {(inputs: Entry_Section_ProofInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Prova`)
};

/**
* | output |
* | --- |
* | "Proof" |
*
* @param {Entry_Section_ProofInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_section_proof = /** @type {((inputs?: Entry_Section_ProofInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Section_ProofInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_section_proof(inputs)
	return en_entry_section_proof(inputs)
});
export { entry_section_proof as "entry.section.proof" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Form_ProofInputs */

const en_form_proof = /** @type {(inputs: Form_ProofInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Proof`)
};

const pt_form_proof = /** @type {(inputs: Form_ProofInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Prova`)
};

/**
* | output |
* | --- |
* | "Proof" |
*
* @param {Form_ProofInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const form_proof = /** @type {((inputs?: Form_ProofInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Form_ProofInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_form_proof(inputs)
	return en_form_proof(inputs)
});
export { form_proof as "form.proof" }
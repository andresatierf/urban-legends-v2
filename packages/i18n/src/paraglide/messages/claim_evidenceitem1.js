/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ index: NonNullable<unknown> }} Claim_Evidenceitem1Inputs */

const en_claim_evidenceitem1 = /** @type {(inputs: Claim_Evidenceitem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Evidence ${i?.index}`)
};

const pt_claim_evidenceitem1 = /** @type {(inputs: Claim_Evidenceitem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Prova ${i?.index}`)
};

/**
* | output |
* | --- |
* | "Evidence {index}" |
*
* @param {Claim_Evidenceitem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_evidenceitem1 = /** @type {((inputs: Claim_Evidenceitem1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Evidenceitem1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_evidenceitem1(inputs)
	return en_claim_evidenceitem1(inputs)
});
export { claim_evidenceitem1 as "claim.evidenceItem" }
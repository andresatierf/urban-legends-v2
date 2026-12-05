/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_EvidenceInputs */

const en_claim_evidence = /** @type {(inputs: Claim_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Evidence`)
};

const pt_claim_evidence = /** @type {(inputs: Claim_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Provas`)
};

/**
* | output |
* | --- |
* | "Evidence" |
*
* @param {Claim_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_evidence = /** @type {((inputs?: Claim_EvidenceInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_EvidenceInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_evidence(inputs)
	return en_claim_evidence(inputs)
});
export { claim_evidence as "claim.evidence" }
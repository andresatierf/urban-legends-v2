/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Replaceevidence1Inputs */

const en_claim_replaceevidence1 = /** @type {(inputs: Claim_Replaceevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Replace evidence`)
};

const pt_claim_replaceevidence1 = /** @type {(inputs: Claim_Replaceevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Substituir provas`)
};

/**
* | output |
* | --- |
* | "Replace evidence" |
*
* @param {Claim_Replaceevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_replaceevidence1 = /** @type {((inputs?: Claim_Replaceevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Replaceevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_replaceevidence1(inputs)
	return en_claim_replaceevidence1(inputs)
});
export { claim_replaceevidence1 as "claim.replaceEvidence" }
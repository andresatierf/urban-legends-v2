/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Claim_Claimedat1Inputs */

const en_claim_claimedat1 = /** @type {(inputs: Claim_Claimedat1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Claimed ${i?.date}`)
};

const pt_claim_claimedat1 = /** @type {(inputs: Claim_Claimedat1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reclamado ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Claimed {date}" |
*
* @param {Claim_Claimedat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_claimedat1 = /** @type {((inputs: Claim_Claimedat1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Claimedat1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_claimedat1(inputs)
	return en_claim_claimedat1(inputs)
});
export { claim_claimedat1 as "claim.claimedAt" }
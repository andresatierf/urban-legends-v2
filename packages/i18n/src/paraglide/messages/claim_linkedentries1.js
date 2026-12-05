/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Linkedentries1Inputs */

const en_claim_linkedentries1 = /** @type {(inputs: Claim_Linkedentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Linked entries`)
};

const pt_claim_linkedentries1 = /** @type {(inputs: Claim_Linkedentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos associados`)
};

/**
* | output |
* | --- |
* | "Linked entries" |
*
* @param {Claim_Linkedentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_linkedentries1 = /** @type {((inputs?: Claim_Linkedentries1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Linkedentries1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_linkedentries1(inputs)
	return en_claim_linkedentries1(inputs)
});
export { claim_linkedentries1 as "claim.linkedEntries" }
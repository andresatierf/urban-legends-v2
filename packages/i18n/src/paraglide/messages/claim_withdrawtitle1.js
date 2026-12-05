/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Withdrawtitle1Inputs */

const en_claim_withdrawtitle1 = /** @type {(inputs: Claim_Withdrawtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Withdraw this claim?`)
};

const pt_claim_withdrawtitle1 = /** @type {(inputs: Claim_Withdrawtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Retirar este pedido?`)
};

/**
* | output |
* | --- |
* | "Withdraw this claim?" |
*
* @param {Claim_Withdrawtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_withdrawtitle1 = /** @type {((inputs?: Claim_Withdrawtitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Withdrawtitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_withdrawtitle1(inputs)
	return en_claim_withdrawtitle1(inputs)
});
export { claim_withdrawtitle1 as "claim.withdrawTitle" }
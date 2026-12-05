/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_WithdrawInputs */

const en_claim_withdraw = /** @type {(inputs: Claim_WithdrawInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Withdraw claim`)
};

const pt_claim_withdraw = /** @type {(inputs: Claim_WithdrawInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Retirar pedido`)
};

/**
* | output |
* | --- |
* | "Withdraw claim" |
*
* @param {Claim_WithdrawInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_withdraw = /** @type {((inputs?: Claim_WithdrawInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_WithdrawInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_withdraw(inputs)
	return en_claim_withdraw(inputs)
});
export { claim_withdraw as "claim.withdraw" }
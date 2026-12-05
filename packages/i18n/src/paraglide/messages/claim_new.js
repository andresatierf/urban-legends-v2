/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_NewInputs */

const en_claim_new = /** @type {(inputs: Claim_NewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim mission`)
};

const pt_claim_new = /** @type {(inputs: Claim_NewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reclamar missão`)
};

/**
* | output |
* | --- |
* | "Claim mission" |
*
* @param {Claim_NewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_new = /** @type {((inputs?: Claim_NewInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_NewInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_new(inputs)
	return en_claim_new(inputs)
});
export { claim_new as "claim.new" }
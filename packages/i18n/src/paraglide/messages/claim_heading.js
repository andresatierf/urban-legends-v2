/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_HeadingInputs */

const en_claim_heading = /** @type {(inputs: Claim_HeadingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission claim`)
};

const pt_claim_heading = /** @type {(inputs: Claim_HeadingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido de missão`)
};

/**
* | output |
* | --- |
* | "Mission claim" |
*
* @param {Claim_HeadingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_heading = /** @type {((inputs?: Claim_HeadingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_HeadingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_heading(inputs)
	return en_claim_heading(inputs)
});
export { claim_heading as "claim.heading" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Nolinkable1Inputs */

const en_claim_nolinkable1 = /** @type {(inputs: Claim_Nolinkable1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team has no entries to link.`)
};

const pt_claim_nolinkable1 = /** @type {(inputs: Claim_Nolinkable1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa não tem registos para associar.`)
};

/**
* | output |
* | --- |
* | "Your team has no entries to link." |
*
* @param {Claim_Nolinkable1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_nolinkable1 = /** @type {((inputs?: Claim_Nolinkable1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Nolinkable1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_nolinkable1(inputs)
	return en_claim_nolinkable1(inputs)
});
export { claim_nolinkable1 as "claim.noLinkable" }
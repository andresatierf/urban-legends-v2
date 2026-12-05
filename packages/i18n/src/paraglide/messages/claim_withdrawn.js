/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_WithdrawnInputs */

const en_claim_withdrawn = /** @type {(inputs: Claim_WithdrawnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim withdrawn.`)
};

const pt_claim_withdrawn = /** @type {(inputs: Claim_WithdrawnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido retirado.`)
};

/**
* | output |
* | --- |
* | "Claim withdrawn." |
*
* @param {Claim_WithdrawnInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_withdrawn = /** @type {((inputs?: Claim_WithdrawnInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_WithdrawnInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_withdrawn(inputs)
	return en_claim_withdrawn(inputs)
});
export { claim_withdrawn as "claim.withdrawn" }
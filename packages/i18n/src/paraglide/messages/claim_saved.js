/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_SavedInputs */

const en_claim_saved = /** @type {(inputs: Claim_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim updated.`)
};

const pt_claim_saved = /** @type {(inputs: Claim_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido atualizado.`)
};

/**
* | output |
* | --- |
* | "Claim updated." |
*
* @param {Claim_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_saved = /** @type {((inputs?: Claim_SavedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_SavedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_saved(inputs)
	return en_claim_saved(inputs)
});
export { claim_saved as "claim.saved" }
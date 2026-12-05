/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Edittitle1Inputs */

const en_claim_edittitle1 = /** @type {(inputs: Claim_Edittitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Edit claim`)
};

const pt_claim_edittitle1 = /** @type {(inputs: Claim_Edittitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Editar pedido`)
};

/**
* | output |
* | --- |
* | "Edit claim" |
*
* @param {Claim_Edittitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_edittitle1 = /** @type {((inputs?: Claim_Edittitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Edittitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_edittitle1(inputs)
	return en_claim_edittitle1(inputs)
});
export { claim_edittitle1 as "claim.editTitle" }
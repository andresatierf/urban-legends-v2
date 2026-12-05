/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claimreview_Approved1Inputs */

const en_claimreview_approved1 = /** @type {(inputs: Claimreview_Approved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim approved.`)
};

const pt_claimreview_approved1 = /** @type {(inputs: Claimreview_Approved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido aprovado.`)
};

/**
* | output |
* | --- |
* | "Claim approved." |
*
* @param {Claimreview_Approved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claimreview_approved1 = /** @type {((inputs?: Claimreview_Approved1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claimreview_Approved1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claimreview_approved1(inputs)
	return en_claimreview_approved1(inputs)
});
export { claimreview_approved1 as "claimReview.approved" }
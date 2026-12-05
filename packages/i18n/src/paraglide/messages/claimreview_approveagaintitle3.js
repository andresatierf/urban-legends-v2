/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claimreview_Approveagaintitle3Inputs */

const en_claimreview_approveagaintitle3 = /** @type {(inputs: Claimreview_Approveagaintitle3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approve this claim again?`)
};

const pt_claimreview_approveagaintitle3 = /** @type {(inputs: Claimreview_Approveagaintitle3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovar este pedido de novo?`)
};

/**
* | output |
* | --- |
* | "Approve this claim again?" |
*
* @param {Claimreview_Approveagaintitle3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claimreview_approveagaintitle3 = /** @type {((inputs?: Claimreview_Approveagaintitle3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claimreview_Approveagaintitle3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claimreview_approveagaintitle3(inputs)
	return en_claimreview_approveagaintitle3(inputs)
});
export { claimreview_approveagaintitle3 as "claimReview.approveAgainTitle" }
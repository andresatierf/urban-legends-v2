/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claimreview_Approvetitle2Inputs */

const en_claimreview_approvetitle2 = /** @type {(inputs: Claimreview_Approvetitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approve this claim?`)
};

const pt_claimreview_approvetitle2 = /** @type {(inputs: Claimreview_Approvetitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovar este pedido?`)
};

/**
* | output |
* | --- |
* | "Approve this claim?" |
*
* @param {Claimreview_Approvetitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claimreview_approvetitle2 = /** @type {((inputs?: Claimreview_Approvetitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claimreview_Approvetitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claimreview_approvetitle2(inputs)
	return en_claimreview_approvetitle2(inputs)
});
export { claimreview_approvetitle2 as "claimReview.approveTitle" }
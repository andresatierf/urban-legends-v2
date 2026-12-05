/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claimreview_Rejecttitle2Inputs */

const en_claimreview_rejecttitle2 = /** @type {(inputs: Claimreview_Rejecttitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reject this claim`)
};

const pt_claimreview_rejecttitle2 = /** @type {(inputs: Claimreview_Rejecttitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitar este pedido`)
};

/**
* | output |
* | --- |
* | "Reject this claim" |
*
* @param {Claimreview_Rejecttitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claimreview_rejecttitle2 = /** @type {((inputs?: Claimreview_Rejecttitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claimreview_Rejecttitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claimreview_rejecttitle2(inputs)
	return en_claimreview_rejecttitle2(inputs)
});
export { claimreview_rejecttitle2 as "claimReview.rejectTitle" }
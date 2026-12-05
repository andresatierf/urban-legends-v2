/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claimreview_Rejected1Inputs */

const en_claimreview_rejected1 = /** @type {(inputs: Claimreview_Rejected1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim rejected.`)
};

const pt_claimreview_rejected1 = /** @type {(inputs: Claimreview_Rejected1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido rejeitado.`)
};

/**
* | output |
* | --- |
* | "Claim rejected." |
*
* @param {Claimreview_Rejected1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claimreview_rejected1 = /** @type {((inputs?: Claimreview_Rejected1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claimreview_Rejected1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claimreview_rejected1(inputs)
	return en_claimreview_rejected1(inputs)
});
export { claimreview_rejected1 as "claimReview.rejected" }
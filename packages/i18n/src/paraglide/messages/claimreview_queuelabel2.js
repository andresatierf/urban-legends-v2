/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claimreview_Queuelabel2Inputs */

const en_claimreview_queuelabel2 = /** @type {(inputs: Claimreview_Queuelabel2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claims to review`)
};

const pt_claimreview_queuelabel2 = /** @type {(inputs: Claimreview_Queuelabel2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedidos por rever`)
};

/**
* | output |
* | --- |
* | "Claims to review" |
*
* @param {Claimreview_Queuelabel2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claimreview_queuelabel2 = /** @type {((inputs?: Claimreview_Queuelabel2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claimreview_Queuelabel2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claimreview_queuelabel2(inputs)
	return en_claimreview_queuelabel2(inputs)
});
export { claimreview_queuelabel2 as "claimReview.queueLabel" }
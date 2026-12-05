/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claimreview_Emptybody2Inputs */

const en_claimreview_emptybody2 = /** @type {(inputs: Claimreview_Emptybody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending claims from the teams you review show up here, oldest first.`)
};

const pt_claimreview_emptybody2 = /** @type {(inputs: Claimreview_Emptybody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os pedidos pendentes das equipas que revês aparecem aqui, os mais antigos primeiro.`)
};

/**
* | output |
* | --- |
* | "Pending claims from the teams you review show up here, oldest first." |
*
* @param {Claimreview_Emptybody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claimreview_emptybody2 = /** @type {((inputs?: Claimreview_Emptybody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claimreview_Emptybody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claimreview_emptybody2(inputs)
	return en_claimreview_emptybody2(inputs)
});
export { claimreview_emptybody2 as "claimReview.emptyBody" }
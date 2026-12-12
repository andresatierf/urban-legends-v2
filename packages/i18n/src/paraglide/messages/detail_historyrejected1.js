/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_Historyrejected1Inputs */

const en_detail_historyrejected1 = /** @type {(inputs: Detail_Historyrejected1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejected by a reviewer`)
};

const pt_detail_historyrejected1 = /** @type {(inputs: Detail_Historyrejected1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitado por um revisor`)
};

/**
* | output |
* | --- |
* | "Rejected by a reviewer" |
*
* @param {Detail_Historyrejected1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_historyrejected1 = /** @type {((inputs?: Detail_Historyrejected1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_Historyrejected1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_historyrejected1(inputs)
	return en_detail_historyrejected1(inputs)
});
export { detail_historyrejected1 as "detail.historyRejected" }
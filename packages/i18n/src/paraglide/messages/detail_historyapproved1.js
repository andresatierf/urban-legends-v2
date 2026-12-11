/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_Historyapproved1Inputs */

const en_detail_historyapproved1 = /** @type {(inputs: Detail_Historyapproved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approved by a reviewer`)
};

const pt_detail_historyapproved1 = /** @type {(inputs: Detail_Historyapproved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovado por um revisor`)
};

/**
* | output |
* | --- |
* | "Approved by a reviewer" |
*
* @param {Detail_Historyapproved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_historyapproved1 = /** @type {((inputs?: Detail_Historyapproved1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_Historyapproved1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_historyapproved1(inputs)
	return en_detail_historyapproved1(inputs)
});
export { detail_historyapproved1 as "detail.historyApproved" }
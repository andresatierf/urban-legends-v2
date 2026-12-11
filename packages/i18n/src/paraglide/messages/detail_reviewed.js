/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ status: NonNullable<unknown> }} Detail_ReviewedInputs */

const en_detail_reviewed = /** @type {(inputs: Detail_ReviewedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reviewed: ${i?.status}`)
};

const pt_detail_reviewed = /** @type {(inputs: Detail_ReviewedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Revisto: ${i?.status}`)
};

/**
* | output |
* | --- |
* | "Reviewed: {status}" |
*
* @param {Detail_ReviewedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_reviewed = /** @type {((inputs: Detail_ReviewedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_ReviewedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_reviewed(inputs)
	return en_detail_reviewed(inputs)
});
export { detail_reviewed as "detail.reviewed" }
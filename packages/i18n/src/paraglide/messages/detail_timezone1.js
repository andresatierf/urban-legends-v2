/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_Timezone1Inputs */

const en_detail_timezone1 = /** @type {(inputs: Detail_Timezone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Time zone`)
};

const pt_detail_timezone1 = /** @type {(inputs: Detail_Timezone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fuso horário`)
};

/**
* | output |
* | --- |
* | "Time zone" |
*
* @param {Detail_Timezone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_timezone1 = /** @type {((inputs?: Detail_Timezone1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_Timezone1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_timezone1(inputs)
	return en_detail_timezone1(inputs)
});
export { detail_timezone1 as "detail.timeZone" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_Recordedby1Inputs */

const en_detail_recordedby1 = /** @type {(inputs: Detail_Recordedby1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recorded by`)
};

const pt_detail_recordedby1 = /** @type {(inputs: Detail_Recordedby1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registado por`)
};

/**
* | output |
* | --- |
* | "Recorded by" |
*
* @param {Detail_Recordedby1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_recordedby1 = /** @type {((inputs?: Detail_Recordedby1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_Recordedby1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_recordedby1(inputs)
	return en_detail_recordedby1(inputs)
});
export { detail_recordedby1 as "detail.recordedBy" }
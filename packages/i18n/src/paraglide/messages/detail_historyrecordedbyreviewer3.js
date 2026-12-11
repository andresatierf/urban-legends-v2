/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_Historyrecordedbyreviewer3Inputs */

const en_detail_historyrecordedbyreviewer3 = /** @type {(inputs: Detail_Historyrecordedbyreviewer3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recorded by a reviewer`)
};

const pt_detail_historyrecordedbyreviewer3 = /** @type {(inputs: Detail_Historyrecordedbyreviewer3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registado por um revisor`)
};

/**
* | output |
* | --- |
* | "Recorded by a reviewer" |
*
* @param {Detail_Historyrecordedbyreviewer3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_historyrecordedbyreviewer3 = /** @type {((inputs?: Detail_Historyrecordedbyreviewer3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_Historyrecordedbyreviewer3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_historyrecordedbyreviewer3(inputs)
	return en_detail_historyrecordedbyreviewer3(inputs)
});
export { detail_historyrecordedbyreviewer3 as "detail.historyRecordedByReviewer" }
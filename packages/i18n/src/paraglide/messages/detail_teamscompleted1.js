/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_Teamscompleted1Inputs */

const en_detail_teamscompleted1 = /** @type {(inputs: Detail_Teamscompleted1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams completed`)
};

const pt_detail_teamscompleted1 = /** @type {(inputs: Detail_Teamscompleted1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipas que concluíram`)
};

/**
* | output |
* | --- |
* | "Teams completed" |
*
* @param {Detail_Teamscompleted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_teamscompleted1 = /** @type {((inputs?: Detail_Teamscompleted1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_Teamscompleted1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_teamscompleted1(inputs)
	return en_detail_teamscompleted1(inputs)
});
export { detail_teamscompleted1 as "detail.teamsCompleted" }
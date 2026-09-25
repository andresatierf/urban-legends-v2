/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Common_Appname1Inputs */

const en_common_appname1 = /** @type {(inputs: Common_Appname1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urban Legends`)
};

const pt_common_appname1 = /** @type {(inputs: Common_Appname1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urban Legends`)
};

/**
* | output |
* | --- |
* | "Urban Legends" |
*
* @param {Common_Appname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const common_appname1 = /** @type {((inputs?: Common_Appname1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Common_Appname1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_common_appname1(inputs)
	return en_common_appname1(inputs)
});
export { common_appname1 as "common.appName" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Appname1Inputs */

const en_appname1 = /** @type {(inputs: Appname1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urban Legends`)
};

const pt_appname1 = /** @type {(inputs: Appname1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urban Legends`)
};

/**
* | output |
* | --- |
* | "Urban Legends" |
*
* @param {Appname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const appname1 = /** @type {((inputs?: Appname1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Appname1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_appname1(inputs)
	return en_appname1(inputs)
});
export { appname1 as "appName" }
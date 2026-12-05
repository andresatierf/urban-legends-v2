/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_New1Inputs */

const en_managemissions_new1 = /** @type {(inputs: Managemissions_New1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`New mission`)
};

const pt_managemissions_new1 = /** @type {(inputs: Managemissions_New1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nova missão`)
};

/**
* | output |
* | --- |
* | "New mission" |
*
* @param {Managemissions_New1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_new1 = /** @type {((inputs?: Managemissions_New1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_New1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_new1(inputs)
	return en_managemissions_new1(inputs)
});
export { managemissions_new1 as "manageMissions.new" }
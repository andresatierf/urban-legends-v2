/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Unlimited1Inputs */

const en_managemissions_unlimited1 = /** @type {(inputs: Managemissions_Unlimited1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unlimited`)
};

const pt_managemissions_unlimited1 = /** @type {(inputs: Managemissions_Unlimited1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ilimitadas`)
};

/**
* | output |
* | --- |
* | "Unlimited" |
*
* @param {Managemissions_Unlimited1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_unlimited1 = /** @type {((inputs?: Managemissions_Unlimited1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Unlimited1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_unlimited1(inputs)
	return en_managemissions_unlimited1(inputs)
});
export { managemissions_unlimited1 as "manageMissions.unlimited" }
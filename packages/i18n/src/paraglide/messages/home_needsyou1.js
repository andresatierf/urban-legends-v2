/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Home_Needsyou1Inputs */

const en_home_needsyou1 = /** @type {(inputs: Home_Needsyou1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Needs you`)
};

const pt_home_needsyou1 = /** @type {(inputs: Home_Needsyou1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Precisa de ti`)
};

/**
* | output |
* | --- |
* | "Needs you" |
*
* @param {Home_Needsyou1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const home_needsyou1 = /** @type {((inputs?: Home_Needsyou1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Needsyou1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_home_needsyou1(inputs)
	return en_home_needsyou1(inputs)
});
export { home_needsyou1 as "home.needsYou" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pushpreferences_All1Inputs */

const en_pushpreferences_all1 = /** @type {(inputs: Pushpreferences_All1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`All categories`)
};

const pt_pushpreferences_all1 = /** @type {(inputs: Pushpreferences_All1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todas as categorias`)
};

/**
* | output |
* | --- |
* | "All categories" |
*
* @param {Pushpreferences_All1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const pushpreferences_all1 = /** @type {((inputs?: Pushpreferences_All1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pushpreferences_All1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_pushpreferences_all1(inputs)
	return en_pushpreferences_all1(inputs)
});
export { pushpreferences_all1 as "pushPreferences.all" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pushpreferences_Competition1Inputs */

const en_pushpreferences_competition1 = /** @type {(inputs: Pushpreferences_Competition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Competition`)
};

const pt_pushpreferences_competition1 = /** @type {(inputs: Pushpreferences_Competition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Competição`)
};

/**
* | output |
* | --- |
* | "Competition" |
*
* @param {Pushpreferences_Competition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const pushpreferences_competition1 = /** @type {((inputs?: Pushpreferences_Competition1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pushpreferences_Competition1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_pushpreferences_competition1(inputs)
	return en_pushpreferences_competition1(inputs)
});
export { pushpreferences_competition1 as "pushPreferences.competition" }
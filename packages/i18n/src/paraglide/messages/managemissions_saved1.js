/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Saved1Inputs */

const en_managemissions_saved1 = /** @type {(inputs: Managemissions_Saved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission saved.`)
};

const pt_managemissions_saved1 = /** @type {(inputs: Managemissions_Saved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão guardada.`)
};

/**
* | output |
* | --- |
* | "Mission saved." |
*
* @param {Managemissions_Saved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_saved1 = /** @type {((inputs?: Managemissions_Saved1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Saved1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_saved1(inputs)
	return en_managemissions_saved1(inputs)
});
export { managemissions_saved1 as "manageMissions.saved" }
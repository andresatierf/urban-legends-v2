/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Removed1Inputs */

const en_managemissions_removed1 = /** @type {(inputs: Managemissions_Removed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission deleted.`)
};

const pt_managemissions_removed1 = /** @type {(inputs: Managemissions_Removed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão eliminada.`)
};

/**
* | output |
* | --- |
* | "Mission deleted." |
*
* @param {Managemissions_Removed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_removed1 = /** @type {((inputs?: Managemissions_Removed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Removed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_removed1(inputs)
	return en_managemissions_removed1(inputs)
});
export { managemissions_removed1 as "manageMissions.removed" }
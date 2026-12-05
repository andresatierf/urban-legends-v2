/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Emptytitle2Inputs */

const en_managemissions_emptytitle2 = /** @type {(inputs: Managemissions_Emptytitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No missions yet`)
};

const pt_managemissions_emptytitle2 = /** @type {(inputs: Managemissions_Emptytitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem missões`)
};

/**
* | output |
* | --- |
* | "No missions yet" |
*
* @param {Managemissions_Emptytitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_emptytitle2 = /** @type {((inputs?: Managemissions_Emptytitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Emptytitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_emptytitle2(inputs)
	return en_managemissions_emptytitle2(inputs)
});
export { managemissions_emptytitle2 as "manageMissions.emptyTitle" }
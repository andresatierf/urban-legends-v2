/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Startsat2Inputs */

const en_managemissions_startsat2 = /** @type {(inputs: Managemissions_Startsat2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Starts`)
};

const pt_managemissions_startsat2 = /** @type {(inputs: Managemissions_Startsat2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Começa`)
};

/**
* | output |
* | --- |
* | "Starts" |
*
* @param {Managemissions_Startsat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_startsat2 = /** @type {((inputs?: Managemissions_Startsat2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Startsat2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_startsat2(inputs)
	return en_managemissions_startsat2(inputs)
});
export { managemissions_startsat2 as "manageMissions.startsAt" }
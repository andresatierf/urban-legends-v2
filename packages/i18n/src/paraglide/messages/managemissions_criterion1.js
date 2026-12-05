/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Criterion1Inputs */

const en_managemissions_criterion1 = /** @type {(inputs: Managemissions_Criterion1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Criterion`)
};

const pt_managemissions_criterion1 = /** @type {(inputs: Managemissions_Criterion1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Critério`)
};

/**
* | output |
* | --- |
* | "Criterion" |
*
* @param {Managemissions_Criterion1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_criterion1 = /** @type {((inputs?: Managemissions_Criterion1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Criterion1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_criterion1(inputs)
	return en_managemissions_criterion1(inputs)
});
export { managemissions_criterion1 as "manageMissions.criterion" }
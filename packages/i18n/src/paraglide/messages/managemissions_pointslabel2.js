/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Pointslabel2Inputs */

const en_managemissions_pointslabel2 = /** @type {(inputs: Managemissions_Pointslabel2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Points`)
};

const pt_managemissions_pointslabel2 = /** @type {(inputs: Managemissions_Pointslabel2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontos`)
};

/**
* | output |
* | --- |
* | "Points" |
*
* @param {Managemissions_Pointslabel2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_pointslabel2 = /** @type {((inputs?: Managemissions_Pointslabel2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Pointslabel2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_pointslabel2(inputs)
	return en_managemissions_pointslabel2(inputs)
});
export { managemissions_pointslabel2 as "manageMissions.pointsLabel" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Endsat2Inputs */

const en_managemissions_endsat2 = /** @type {(inputs: Managemissions_Endsat2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ends`)
};

const pt_managemissions_endsat2 = /** @type {(inputs: Managemissions_Endsat2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Termina`)
};

/**
* | output |
* | --- |
* | "Ends" |
*
* @param {Managemissions_Endsat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_endsat2 = /** @type {((inputs?: Managemissions_Endsat2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Endsat2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_endsat2(inputs)
	return en_managemissions_endsat2(inputs)
});
export { managemissions_endsat2 as "manageMissions.endsAt" }
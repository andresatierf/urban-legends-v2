/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Limitlabel2Inputs */

const en_managemissions_limitlabel2 = /** @type {(inputs: Managemissions_Limitlabel2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completions per team`)
};

const pt_managemissions_limitlabel2 = /** @type {(inputs: Managemissions_Limitlabel2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conclusões por equipa`)
};

/**
* | output |
* | --- |
* | "Completions per team" |
*
* @param {Managemissions_Limitlabel2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_limitlabel2 = /** @type {((inputs?: Managemissions_Limitlabel2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Limitlabel2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_limitlabel2(inputs)
	return en_managemissions_limitlabel2(inputs)
});
export { managemissions_limitlabel2 as "manageMissions.limitLabel" }
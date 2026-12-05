/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Unlimitedcompletions2Inputs */

const en_managemissions_unlimitedcompletions2 = /** @type {(inputs: Managemissions_Unlimitedcompletions2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unlimited completions`)
};

const pt_managemissions_unlimitedcompletions2 = /** @type {(inputs: Managemissions_Unlimitedcompletions2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conclusões ilimitadas`)
};

/**
* | output |
* | --- |
* | "Unlimited completions" |
*
* @param {Managemissions_Unlimitedcompletions2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_unlimitedcompletions2 = /** @type {((inputs?: Managemissions_Unlimitedcompletions2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Unlimitedcompletions2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_unlimitedcompletions2(inputs)
	return en_managemissions_unlimitedcompletions2(inputs)
});
export { managemissions_unlimitedcompletions2 as "manageMissions.unlimitedCompletions" }
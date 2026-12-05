/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Ended1Inputs */

const en_managemissions_ended1 = /** @type {(inputs: Managemissions_Ended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This competition has ended, so its missions can no longer change.`)
};

const pt_managemissions_ended1 = /** @type {(inputs: Managemissions_Ended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta competição terminou, por isso as suas missões já não podem mudar.`)
};

/**
* | output |
* | --- |
* | "This competition has ended, so its missions can no longer change." |
*
* @param {Managemissions_Ended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_ended1 = /** @type {((inputs?: Managemissions_Ended1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Ended1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_ended1(inputs)
	return en_managemissions_ended1(inputs)
});
export { managemissions_ended1 as "manageMissions.ended" }
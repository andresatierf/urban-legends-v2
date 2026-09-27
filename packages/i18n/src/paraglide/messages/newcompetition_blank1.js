/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Blank1Inputs */

const en_newcompetition_blank1 = /** @type {(inputs: Newcompetition_Blank1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Blank`)
};

const pt_newcompetition_blank1 = /** @type {(inputs: Newcompetition_Blank1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Em branco`)
};

/**
* | output |
* | --- |
* | "Blank" |
*
* @param {Newcompetition_Blank1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_blank1 = /** @type {((inputs?: Newcompetition_Blank1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Blank1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_blank1(inputs)
	return en_newcompetition_blank1(inputs)
});
export { newcompetition_blank1 as "newCompetition.blank" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Startingpoint2Inputs */

const en_newcompetition_startingpoint2 = /** @type {(inputs: Newcompetition_Startingpoint2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Start from`)
};

const pt_newcompetition_startingpoint2 = /** @type {(inputs: Newcompetition_Startingpoint2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Começar a partir de`)
};

/**
* | output |
* | --- |
* | "Start from" |
*
* @param {Newcompetition_Startingpoint2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_startingpoint2 = /** @type {((inputs?: Newcompetition_Startingpoint2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Startingpoint2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_startingpoint2(inputs)
	return en_newcompetition_startingpoint2(inputs)
});
export { newcompetition_startingpoint2 as "newCompetition.startingPoint" }
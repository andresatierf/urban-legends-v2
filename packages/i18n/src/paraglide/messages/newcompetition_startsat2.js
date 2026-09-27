/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Startsat2Inputs */

const en_newcompetition_startsat2 = /** @type {(inputs: Newcompetition_Startsat2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Scoring starts`)
};

const pt_newcompetition_startsat2 = /** @type {(inputs: Newcompetition_Startsat2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontuação começa`)
};

/**
* | output |
* | --- |
* | "Scoring starts" |
*
* @param {Newcompetition_Startsat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_startsat2 = /** @type {((inputs?: Newcompetition_Startsat2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Startsat2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_startsat2(inputs)
	return en_newcompetition_startsat2(inputs)
});
export { newcompetition_startsat2 as "newCompetition.startsAt" }
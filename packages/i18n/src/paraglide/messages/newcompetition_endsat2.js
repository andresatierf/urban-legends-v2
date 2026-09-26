/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Endsat2Inputs */

const en_newcompetition_endsat2 = /** @type {(inputs: Newcompetition_Endsat2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Scoring ends`)
};

const pt_newcompetition_endsat2 = /** @type {(inputs: Newcompetition_Endsat2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontuação termina`)
};

/**
* | output |
* | --- |
* | "Scoring ends" |
*
* @param {Newcompetition_Endsat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_endsat2 = /** @type {((inputs?: Newcompetition_Endsat2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Endsat2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_endsat2(inputs)
	return en_newcompetition_endsat2(inputs)
});
export { newcompetition_endsat2 as "newCompetition.endsAt" }
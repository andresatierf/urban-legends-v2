/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Competitionnotactive2Inputs */

const en_error_competitionnotactive2 = /** @type {(inputs: Error_Competitionnotactive2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That can only be done while the competition is running.`)
};

const pt_error_competitionnotactive2 = /** @type {(inputs: Error_Competitionnotactive2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Isso só pode ser feito enquanto a competição está a decorrer.`)
};

/**
* | output |
* | --- |
* | "That can only be done while the competition is running." |
*
* @param {Error_Competitionnotactive2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_competitionnotactive2 = /** @type {((inputs?: Error_Competitionnotactive2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Competitionnotactive2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_competitionnotactive2(inputs)
	return en_error_competitionnotactive2(inputs)
});
export { error_competitionnotactive2 as "error.competitionNotActive" }
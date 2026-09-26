/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Competitionended1Inputs */

const en_error_competitionended1 = /** @type {(inputs: Error_Competitionended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This competition has ended and can't be changed.`)
};

const pt_error_competitionended1 = /** @type {(inputs: Error_Competitionended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta competição terminou e já não pode ser alterada.`)
};

/**
* | output |
* | --- |
* | "This competition has ended and can't be changed." |
*
* @param {Error_Competitionended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_competitionended1 = /** @type {((inputs?: Error_Competitionended1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Competitionended1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_competitionended1(inputs)
	return en_error_competitionended1(inputs)
});
export { error_competitionended1 as "error.competitionEnded" }
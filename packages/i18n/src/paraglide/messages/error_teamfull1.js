/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Teamfull1Inputs */

const en_error_teamfull1 = /** @type {(inputs: Error_Teamfull1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That team is full.`)
};

const pt_error_teamfull1 = /** @type {(inputs: Error_Teamfull1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Essa equipa está completa.`)
};

/**
* | output |
* | --- |
* | "That team is full." |
*
* @param {Error_Teamfull1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_teamfull1 = /** @type {((inputs?: Error_Teamfull1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Teamfull1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_teamfull1(inputs)
	return en_error_teamfull1(inputs)
});
export { error_teamfull1 as "error.teamFull" }
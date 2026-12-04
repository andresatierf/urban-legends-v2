/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidamount1Inputs */

const en_error_invalidamount1 = /** @type {(inputs: Error_Invalidamount1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`An adjustment needs a non-zero whole number of points, up to 10,000 either way.`)
};

const pt_error_invalidamount1 = /** @type {(inputs: Error_Invalidamount1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Um ajuste tem de ser um número inteiro de pontos diferente de zero, até 10 000 para mais ou para menos.`)
};

/**
* | output |
* | --- |
* | "An adjustment needs a non-zero whole number of points, up to 10,000 either way." |
*
* @param {Error_Invalidamount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidamount1 = /** @type {((inputs?: Error_Invalidamount1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidamount1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidamount1(inputs)
	return en_error_invalidamount1(inputs)
});
export { error_invalidamount1 as "error.invalidAmount" }
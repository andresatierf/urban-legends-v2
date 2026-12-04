/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Alreadyreversed1Inputs */

const en_error_alreadyreversed1 = /** @type {(inputs: Error_Alreadyreversed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That adjustment has already been reversed.`)
};

const pt_error_alreadyreversed1 = /** @type {(inputs: Error_Alreadyreversed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esse ajuste já foi revertido.`)
};

/**
* | output |
* | --- |
* | "That adjustment has already been reversed." |
*
* @param {Error_Alreadyreversed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_alreadyreversed1 = /** @type {((inputs?: Error_Alreadyreversed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Alreadyreversed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_alreadyreversed1(inputs)
	return en_error_alreadyreversed1(inputs)
});
export { error_alreadyreversed1 as "error.alreadyReversed" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Nametaken1Inputs */

const en_error_nametaken1 = /** @type {(inputs: Error_Nametaken1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Another competition already has that name.`)
};

const pt_error_nametaken1 = /** @type {(inputs: Error_Nametaken1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Já existe outra competição com esse nome.`)
};

/**
* | output |
* | --- |
* | "Another competition already has that name." |
*
* @param {Error_Nametaken1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_nametaken1 = /** @type {((inputs?: Error_Nametaken1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Nametaken1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_nametaken1(inputs)
	return en_error_nametaken1(inputs)
});
export { error_nametaken1 as "error.nameTaken" }
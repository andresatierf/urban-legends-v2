/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidmissionwindow2Inputs */

const en_error_invalidmissionwindow2 = /** @type {(inputs: Error_Invalidmissionwindow2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The mission must end after it starts.`)
};

const pt_error_invalidmissionwindow2 = /** @type {(inputs: Error_Invalidmissionwindow2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A missão tem de terminar depois de começar.`)
};

/**
* | output |
* | --- |
* | "The mission must end after it starts." |
*
* @param {Error_Invalidmissionwindow2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidmissionwindow2 = /** @type {((inputs?: Error_Invalidmissionwindow2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidmissionwindow2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidmissionwindow2(inputs)
	return en_error_invalidmissionwindow2(inputs)
});
export { error_invalidmissionwindow2 as "error.invalidMissionWindow" }
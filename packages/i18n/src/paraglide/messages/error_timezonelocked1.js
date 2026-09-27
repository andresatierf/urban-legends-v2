/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Timezonelocked1Inputs */

const en_error_timezonelocked1 = /** @type {(inputs: Error_Timezonelocked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The time zone can't change once registration has opened.`)
};

const pt_error_timezonelocked1 = /** @type {(inputs: Error_Timezonelocked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O fuso horário não pode mudar depois de as inscrições abrirem.`)
};

/**
* | output |
* | --- |
* | "The time zone can't change once registration has opened." |
*
* @param {Error_Timezonelocked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_timezonelocked1 = /** @type {((inputs?: Error_Timezonelocked1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Timezonelocked1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_timezonelocked1(inputs)
	return en_error_timezonelocked1(inputs)
});
export { error_timezonelocked1 as "error.timezoneLocked" }
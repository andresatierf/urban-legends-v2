/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Occurredoutsidewindow2Inputs */

const en_error_occurredoutsidewindow2 = /** @type {(inputs: Error_Occurredoutsidewindow2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That time is outside the scoring window, or still in the future.`)
};

const pt_error_occurredoutsidewindow2 = /** @type {(inputs: Error_Occurredoutsidewindow2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Essa hora está fora do período de pontuação, ou ainda no futuro.`)
};

/**
* | output |
* | --- |
* | "That time is outside the scoring window, or still in the future." |
*
* @param {Error_Occurredoutsidewindow2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_occurredoutsidewindow2 = /** @type {((inputs?: Error_Occurredoutsidewindow2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Occurredoutsidewindow2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_occurredoutsidewindow2(inputs)
	return en_error_occurredoutsidewindow2(inputs)
});
export { error_occurredoutsidewindow2 as "error.occurredOutsideWindow" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invaliddates1Inputs */

const en_error_invaliddates1 = /** @type {(inputs: Error_Invaliddates1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Check the dates: each phase has to end after it starts.`)
};

const pt_error_invaliddates1 = /** @type {(inputs: Error_Invaliddates1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verifica as datas: cada fase tem de terminar depois de começar.`)
};

/**
* | output |
* | --- |
* | "Check the dates: each phase has to end after it starts." |
*
* @param {Error_Invaliddates1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invaliddates1 = /** @type {((inputs?: Error_Invaliddates1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invaliddates1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invaliddates1(inputs)
	return en_error_invaliddates1(inputs)
});
export { error_invaliddates1 as "error.invalidDates" }
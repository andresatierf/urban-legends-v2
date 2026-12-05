/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Completionlimitreached2Inputs */

const en_error_completionlimitreached2 = /** @type {(inputs: Error_Completionlimitreached2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This team has already used every completion of this mission.`)
};

const pt_error_completionlimitreached2 = /** @type {(inputs: Error_Completionlimitreached2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta equipa já usou todas as conclusões desta missão.`)
};

/**
* | output |
* | --- |
* | "This team has already used every completion of this mission." |
*
* @param {Error_Completionlimitreached2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_completionlimitreached2 = /** @type {((inputs?: Error_Completionlimitreached2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Completionlimitreached2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_completionlimitreached2(inputs)
	return en_error_completionlimitreached2(inputs)
});
export { error_completionlimitreached2 as "error.completionLimitReached" }
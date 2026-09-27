/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Teamclosed1Inputs */

const en_error_teamclosed1 = /** @type {(inputs: Error_Teamclosed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That team isn't taking join requests.`)
};

const pt_error_teamclosed1 = /** @type {(inputs: Error_Teamclosed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Essa equipa não está a aceitar pedidos de adesão.`)
};

/**
* | output |
* | --- |
* | "That team isn't taking join requests." |
*
* @param {Error_Teamclosed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_teamclosed1 = /** @type {((inputs?: Error_Teamclosed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Teamclosed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_teamclosed1(inputs)
	return en_error_teamclosed1(inputs)
});
export { error_teamclosed1 as "error.teamClosed" }
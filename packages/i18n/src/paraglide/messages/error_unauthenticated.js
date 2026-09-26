/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_UnauthenticatedInputs */

const en_error_unauthenticated = /** @type {(inputs: Error_UnauthenticatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You need to sign in to do that.`)
};

const pt_error_unauthenticated = /** @type {(inputs: Error_UnauthenticatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tens de iniciar sessão para fazer isso.`)
};

/**
* | output |
* | --- |
* | "You need to sign in to do that." |
*
* @param {Error_UnauthenticatedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_unauthenticated = /** @type {((inputs?: Error_UnauthenticatedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_UnauthenticatedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_unauthenticated(inputs)
	return en_error_unauthenticated(inputs)
});
export { error_unauthenticated as "error.unauthenticated" }
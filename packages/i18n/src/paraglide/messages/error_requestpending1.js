/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Requestpending1Inputs */

const en_error_requestpending1 = /** @type {(inputs: Error_Requestpending1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`There's already a pending request for this team.`)
};

const pt_error_requestpending1 = /** @type {(inputs: Error_Requestpending1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Já existe um pedido pendente para esta equipa.`)
};

/**
* | output |
* | --- |
* | "There's already a pending request for this team." |
*
* @param {Error_Requestpending1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_requestpending1 = /** @type {((inputs?: Error_Requestpending1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Requestpending1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_requestpending1(inputs)
	return en_error_requestpending1(inputs)
});
export { error_requestpending1 as "error.requestPending" }
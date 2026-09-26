/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Session_Sendcode1Inputs */

const en_session_sendcode1 = /** @type {(inputs: Session_Sendcode1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Send code`)
};

const pt_session_sendcode1 = /** @type {(inputs: Session_Sendcode1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enviar código`)
};

/**
* | output |
* | --- |
* | "Send code" |
*
* @param {Session_Sendcode1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_sendcode1 = /** @type {((inputs?: Session_Sendcode1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Sendcode1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_sendcode1(inputs)
	return en_session_sendcode1(inputs)
});
export { session_sendcode1 as "session.sendCode" }
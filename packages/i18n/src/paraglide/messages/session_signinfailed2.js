/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Session_Signinfailed2Inputs */

const en_session_signinfailed2 = /** @type {(inputs: Session_Signinfailed2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That didn't work. Check the email or code and try again.`)
};

const pt_session_signinfailed2 = /** @type {(inputs: Session_Signinfailed2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não funcionou. Verifica o email ou o código e tenta novamente.`)
};

/**
* | output |
* | --- |
* | "That didn't work. Check the email or code and try again." |
*
* @param {Session_Signinfailed2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_signinfailed2 = /** @type {((inputs?: Session_Signinfailed2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Signinfailed2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_signinfailed2(inputs)
	return en_session_signinfailed2(inputs)
});
export { session_signinfailed2 as "session.signInFailed" }
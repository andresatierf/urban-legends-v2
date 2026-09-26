/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Session_Signintitle2Inputs */

const en_session_signintitle2 = /** @type {(inputs: Session_Signintitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sign in`)
};

const pt_session_signintitle2 = /** @type {(inputs: Session_Signintitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Iniciar sessão`)
};

/**
* | output |
* | --- |
* | "Sign in" |
*
* @param {Session_Signintitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_signintitle2 = /** @type {((inputs?: Session_Signintitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Signintitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_signintitle2(inputs)
	return en_session_signintitle2(inputs)
});
export { session_signintitle2 as "session.signInTitle" }
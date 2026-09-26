/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Session_Codelabel1Inputs */

const en_session_codelabel1 = /** @type {(inputs: Session_Codelabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Code`)
};

const pt_session_codelabel1 = /** @type {(inputs: Session_Codelabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Código`)
};

/**
* | output |
* | --- |
* | "Code" |
*
* @param {Session_Codelabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_codelabel1 = /** @type {((inputs?: Session_Codelabel1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Codelabel1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_codelabel1(inputs)
	return en_session_codelabel1(inputs)
});
export { session_codelabel1 as "session.codeLabel" }
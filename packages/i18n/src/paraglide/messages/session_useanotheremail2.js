/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Session_Useanotheremail2Inputs */

const en_session_useanotheremail2 = /** @type {(inputs: Session_Useanotheremail2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Use a different email`)
};

const pt_session_useanotheremail2 = /** @type {(inputs: Session_Useanotheremail2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Usar outro email`)
};

/**
* | output |
* | --- |
* | "Use a different email" |
*
* @param {Session_Useanotheremail2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_useanotheremail2 = /** @type {((inputs?: Session_Useanotheremail2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Useanotheremail2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_useanotheremail2(inputs)
	return en_session_useanotheremail2(inputs)
});
export { session_useanotheremail2 as "session.useAnotherEmail" }
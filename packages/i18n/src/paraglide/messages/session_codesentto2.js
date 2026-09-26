/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ email: NonNullable<unknown> }} Session_Codesentto2Inputs */

const en_session_codesentto2 = /** @type {(inputs: Session_Codesentto2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`We sent a code to ${i?.email}`)
};

const pt_session_codesentto2 = /** @type {(inputs: Session_Codesentto2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Enviámos um código para ${i?.email}`)
};

/**
* | output |
* | --- |
* | "We sent a code to {email}" |
*
* @param {Session_Codesentto2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_codesentto2 = /** @type {((inputs: Session_Codesentto2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Codesentto2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_codesentto2(inputs)
	return en_session_codesentto2(inputs)
});
export { session_codesentto2 as "session.codeSentTo" }
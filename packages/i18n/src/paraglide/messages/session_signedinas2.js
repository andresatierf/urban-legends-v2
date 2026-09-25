/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Session_Signedinas2Inputs */

const en_session_signedinas2 = /** @type {(inputs: Session_Signedinas2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Signed in as ${i?.name}`)
};

const pt_session_signedinas2 = /** @type {(inputs: Session_Signedinas2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Sessão iniciada como ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Signed in as {name}" |
*
* @param {Session_Signedinas2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_signedinas2 = /** @type {((inputs: Session_Signedinas2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Signedinas2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_signedinas2(inputs)
	return en_session_signedinas2(inputs)
});
export { session_signedinas2 as "session.signedInAs" }
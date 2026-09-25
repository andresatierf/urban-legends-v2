/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Session_Accountdeletedbody2Inputs */

const en_session_accountdeletedbody2 = /** @type {(inputs: Session_Accountdeletedbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`It was deleted, so you've been signed out.`)
};

const pt_session_accountdeletedbody2 = /** @type {(inputs: Session_Accountdeletedbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Foi eliminada, por isso terminámos a tua sessão.`)
};

/**
* | output |
* | --- |
* | "It was deleted, so you've been signed out." |
*
* @param {Session_Accountdeletedbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_accountdeletedbody2 = /** @type {((inputs?: Session_Accountdeletedbody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Accountdeletedbody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_accountdeletedbody2(inputs)
	return en_session_accountdeletedbody2(inputs)
});
export { session_accountdeletedbody2 as "session.accountDeletedBody" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Session_Accountdeletedtitle2Inputs */

const en_session_accountdeletedtitle2 = /** @type {(inputs: Session_Accountdeletedtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This account no longer exists`)
};

const pt_session_accountdeletedtitle2 = /** @type {(inputs: Session_Accountdeletedtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta conta já não existe`)
};

/**
* | output |
* | --- |
* | "This account no longer exists" |
*
* @param {Session_Accountdeletedtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_accountdeletedtitle2 = /** @type {((inputs?: Session_Accountdeletedtitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Accountdeletedtitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_accountdeletedtitle2(inputs)
	return en_session_accountdeletedtitle2(inputs)
});
export { session_accountdeletedtitle2 as "session.accountDeletedTitle" }
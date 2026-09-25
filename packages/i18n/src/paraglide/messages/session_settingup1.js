/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Session_Settingup1Inputs */

const en_session_settingup1 = /** @type {(inputs: Session_Settingup1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Setting up your account…`)
};

const pt_session_settingup1 = /** @type {(inputs: Session_Settingup1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A configurar a tua conta…`)
};

/**
* | output |
* | --- |
* | "Setting up your account…" |
*
* @param {Session_Settingup1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const session_settingup1 = /** @type {((inputs?: Session_Settingup1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Session_Settingup1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_session_settingup1(inputs)
	return en_session_settingup1(inputs)
});
export { session_settingup1 as "session.settingUp" }
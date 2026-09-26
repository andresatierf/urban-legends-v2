/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Signoutconfirm2Inputs */

const en_profile_signoutconfirm2 = /** @type {(inputs: Profile_Signoutconfirm2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sign out?`)
};

const pt_profile_signoutconfirm2 = /** @type {(inputs: Profile_Signoutconfirm2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Terminar sessão?`)
};

/**
* | output |
* | --- |
* | "Sign out?" |
*
* @param {Profile_Signoutconfirm2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const profile_signoutconfirm2 = /** @type {((inputs?: Profile_Signoutconfirm2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Signoutconfirm2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_profile_signoutconfirm2(inputs)
	return en_profile_signoutconfirm2(inputs)
});
export { profile_signoutconfirm2 as "profile.signOutConfirm" }
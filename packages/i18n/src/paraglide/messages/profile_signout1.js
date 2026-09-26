/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Signout1Inputs */

const en_profile_signout1 = /** @type {(inputs: Profile_Signout1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sign out`)
};

const pt_profile_signout1 = /** @type {(inputs: Profile_Signout1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Terminar sessão`)
};

/**
* | output |
* | --- |
* | "Sign out" |
*
* @param {Profile_Signout1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const profile_signout1 = /** @type {((inputs?: Profile_Signout1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Signout1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_profile_signout1(inputs)
	return en_profile_signout1(inputs)
});
export { profile_signout1 as "profile.signOut" }
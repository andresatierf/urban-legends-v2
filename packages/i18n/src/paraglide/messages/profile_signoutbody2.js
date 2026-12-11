/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Signoutbody2Inputs */

const en_profile_signoutbody2 = /** @type {(inputs: Profile_Signoutbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You'll need to sign in again to use Urban Legends on this device.`)
};

const pt_profile_signoutbody2 = /** @type {(inputs: Profile_Signoutbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Vais ter de voltar a entrar para usar o Urban Legends neste dispositivo.`)
};

/**
* | output |
* | --- |
* | "You'll need to sign in again to use Urban Legends on this device." |
*
* @param {Profile_Signoutbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const profile_signoutbody2 = /** @type {((inputs?: Profile_Signoutbody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Signoutbody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_profile_signoutbody2(inputs)
	return en_profile_signoutbody2(inputs)
});
export { profile_signoutbody2 as "profile.signOutBody" }
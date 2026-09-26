/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_TimezoneInputs */

const en_profile_timezone = /** @type {(inputs: Profile_TimezoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Display timezone`)
};

const pt_profile_timezone = /** @type {(inputs: Profile_TimezoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fuso horário`)
};

/**
* | output |
* | --- |
* | "Display timezone" |
*
* @param {Profile_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const profile_timezone = /** @type {((inputs?: Profile_TimezoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_TimezoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_profile_timezone(inputs)
	return en_profile_timezone(inputs)
});
export { profile_timezone as "profile.timezone" }
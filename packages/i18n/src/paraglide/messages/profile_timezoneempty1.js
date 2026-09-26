/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Timezoneempty1Inputs */

const en_profile_timezoneempty1 = /** @type {(inputs: Profile_Timezoneempty1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No matching time zone`)
};

const pt_profile_timezoneempty1 = /** @type {(inputs: Profile_Timezoneempty1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhum fuso horário corresponde`)
};

/**
* | output |
* | --- |
* | "No matching time zone" |
*
* @param {Profile_Timezoneempty1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const profile_timezoneempty1 = /** @type {((inputs?: Profile_Timezoneempty1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Timezoneempty1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_profile_timezoneempty1(inputs)
	return en_profile_timezoneempty1(inputs)
});
export { profile_timezoneempty1 as "profile.timezoneEmpty" }
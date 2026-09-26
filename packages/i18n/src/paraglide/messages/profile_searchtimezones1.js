/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Searchtimezones1Inputs */

const en_profile_searchtimezones1 = /** @type {(inputs: Profile_Searchtimezones1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Search time zones`)
};

const pt_profile_searchtimezones1 = /** @type {(inputs: Profile_Searchtimezones1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Procurar fusos horários`)
};

/**
* | output |
* | --- |
* | "Search time zones" |
*
* @param {Profile_Searchtimezones1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const profile_searchtimezones1 = /** @type {((inputs?: Profile_Searchtimezones1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Searchtimezones1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_profile_searchtimezones1(inputs)
	return en_profile_searchtimezones1(inputs)
});
export { profile_searchtimezones1 as "profile.searchTimezones" }
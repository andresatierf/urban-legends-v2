/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Languageen1Inputs */

const en_settings_languageen1 = /** @type {(inputs: Settings_Languageen1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`English`)
};

const pt_settings_languageen1 = /** @type {(inputs: Settings_Languageen1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`English`)
};

/**
* | output |
* | --- |
* | "English" |
*
* @param {Settings_Languageen1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const settings_languageen1 = /** @type {((inputs?: Settings_Languageen1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Languageen1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_settings_languageen1(inputs)
	return en_settings_languageen1(inputs)
});
export { settings_languageen1 as "settings.languageEn" }
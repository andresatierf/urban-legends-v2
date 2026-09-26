/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Languagept1Inputs */

const en_settings_languagept1 = /** @type {(inputs: Settings_Languagept1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Português`)
};

const pt_settings_languagept1 = /** @type {(inputs: Settings_Languagept1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Português`)
};

/**
* | output |
* | --- |
* | "Português" |
*
* @param {Settings_Languagept1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const settings_languagept1 = /** @type {((inputs?: Settings_Languagept1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Languagept1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_settings_languagept1(inputs)
	return en_settings_languagept1(inputs)
});
export { settings_languagept1 as "settings.languagePt" }
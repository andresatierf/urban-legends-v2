/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Themesystem1Inputs */

const en_settings_themesystem1 = /** @type {(inputs: Settings_Themesystem1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`System`)
};

const pt_settings_themesystem1 = /** @type {(inputs: Settings_Themesystem1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sistema`)
};

/**
* | output |
* | --- |
* | "System" |
*
* @param {Settings_Themesystem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const settings_themesystem1 = /** @type {((inputs?: Settings_Themesystem1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Themesystem1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_settings_themesystem1(inputs)
	return en_settings_themesystem1(inputs)
});
export { settings_themesystem1 as "settings.themeSystem" }
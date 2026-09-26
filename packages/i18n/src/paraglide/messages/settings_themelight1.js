/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Themelight1Inputs */

const en_settings_themelight1 = /** @type {(inputs: Settings_Themelight1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Light`)
};

const pt_settings_themelight1 = /** @type {(inputs: Settings_Themelight1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claro`)
};

/**
* | output |
* | --- |
* | "Light" |
*
* @param {Settings_Themelight1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const settings_themelight1 = /** @type {((inputs?: Settings_Themelight1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Themelight1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_settings_themelight1(inputs)
	return en_settings_themelight1(inputs)
});
export { settings_themelight1 as "settings.themeLight" }
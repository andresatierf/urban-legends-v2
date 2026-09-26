/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Themedark1Inputs */

const en_settings_themedark1 = /** @type {(inputs: Settings_Themedark1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dark`)
};

const pt_settings_themedark1 = /** @type {(inputs: Settings_Themedark1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escuro`)
};

/**
* | output |
* | --- |
* | "Dark" |
*
* @param {Settings_Themedark1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const settings_themedark1 = /** @type {((inputs?: Settings_Themedark1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Themedark1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_settings_themedark1(inputs)
	return en_settings_themedark1(inputs)
});
export { settings_themedark1 as "settings.themeDark" }
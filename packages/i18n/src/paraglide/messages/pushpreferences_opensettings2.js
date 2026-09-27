/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pushpreferences_Opensettings2Inputs */

const en_pushpreferences_opensettings2 = /** @type {(inputs: Pushpreferences_Opensettings2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open system settings`)
};

const pt_pushpreferences_opensettings2 = /** @type {(inputs: Pushpreferences_Opensettings2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abrir definições do sistema`)
};

/**
* | output |
* | --- |
* | "Open system settings" |
*
* @param {Pushpreferences_Opensettings2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const pushpreferences_opensettings2 = /** @type {((inputs?: Pushpreferences_Opensettings2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pushpreferences_Opensettings2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_pushpreferences_opensettings2(inputs)
	return en_pushpreferences_opensettings2(inputs)
});
export { pushpreferences_opensettings2 as "pushPreferences.openSettings" }
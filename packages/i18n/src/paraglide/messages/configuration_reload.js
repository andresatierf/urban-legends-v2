/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_ReloadInputs */

const en_configuration_reload = /** @type {(inputs: Configuration_ReloadInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reload`)
};

const pt_configuration_reload = /** @type {(inputs: Configuration_ReloadInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recarregar`)
};

/**
* | output |
* | --- |
* | "Reload" |
*
* @param {Configuration_ReloadInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reload = /** @type {((inputs?: Configuration_ReloadInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_ReloadInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reload(inputs)
	return en_configuration_reload(inputs)
});
export { configuration_reload as "configuration.reload" }
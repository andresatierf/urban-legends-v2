/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_RestoreInputs */

const en_configuration_restore = /** @type {(inputs: Configuration_RestoreInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Restore`)
};

const pt_configuration_restore = /** @type {(inputs: Configuration_RestoreInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Restaurar`)
};

/**
* | output |
* | --- |
* | "Restore" |
*
* @param {Configuration_RestoreInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_restore = /** @type {((inputs?: Configuration_RestoreInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_RestoreInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_restore(inputs)
	return en_configuration_restore(inputs)
});
export { configuration_restore as "configuration.restore" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ version: NonNullable<unknown> }} Configuration_SavedInputs */

const en_configuration_saved = /** @type {(inputs: Configuration_SavedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Saved as version ${i?.version}.`)
};

const pt_configuration_saved = /** @type {(inputs: Configuration_SavedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Guardado como versão ${i?.version}.`)
};

/**
* | output |
* | --- |
* | "Saved as version {version}." |
*
* @param {Configuration_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_saved = /** @type {((inputs: Configuration_SavedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_SavedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_saved(inputs)
	return en_configuration_saved(inputs)
});
export { configuration_saved as "configuration.saved" }
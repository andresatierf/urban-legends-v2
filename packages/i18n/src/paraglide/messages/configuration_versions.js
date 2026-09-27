/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_VersionsInputs */

const en_configuration_versions = /** @type {(inputs: Configuration_VersionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Versions`)
};

const pt_configuration_versions = /** @type {(inputs: Configuration_VersionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Versões`)
};

/**
* | output |
* | --- |
* | "Versions" |
*
* @param {Configuration_VersionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_versions = /** @type {((inputs?: Configuration_VersionsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_VersionsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_versions(inputs)
	return en_configuration_versions(inputs)
});
export { configuration_versions as "configuration.versions" }
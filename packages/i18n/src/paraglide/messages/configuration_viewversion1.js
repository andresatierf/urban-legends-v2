/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ version: NonNullable<unknown> }} Configuration_Viewversion1Inputs */

const en_configuration_viewversion1 = /** @type {(inputs: Configuration_Viewversion1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`View version ${i?.version}`)
};

const pt_configuration_viewversion1 = /** @type {(inputs: Configuration_Viewversion1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Ver versão ${i?.version}`)
};

/**
* | output |
* | --- |
* | "View version {version}" |
*
* @param {Configuration_Viewversion1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_viewversion1 = /** @type {((inputs: Configuration_Viewversion1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Viewversion1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_viewversion1(inputs)
	return en_configuration_viewversion1(inputs)
});
export { configuration_viewversion1 as "configuration.viewVersion" }
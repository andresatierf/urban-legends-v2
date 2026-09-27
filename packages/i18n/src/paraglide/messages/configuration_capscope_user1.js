/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Capscope_User1Inputs */

const en_configuration_capscope_user1 = /** @type {(inputs: Configuration_Capscope_User1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Person`)
};

const pt_configuration_capscope_user1 = /** @type {(inputs: Configuration_Capscope_User1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pessoa`)
};

/**
* | output |
* | --- |
* | "Person" |
*
* @param {Configuration_Capscope_User1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_capscope_user1 = /** @type {((inputs?: Configuration_Capscope_User1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Capscope_User1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_capscope_user1(inputs)
	return en_configuration_capscope_user1(inputs)
});
export { configuration_capscope_user1 as "configuration.capScope.user" }
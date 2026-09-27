/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Capscope_Team1Inputs */

const en_configuration_capscope_team1 = /** @type {(inputs: Configuration_Capscope_Team1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team`)
};

const pt_configuration_capscope_team1 = /** @type {(inputs: Configuration_Capscope_Team1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipa`)
};

/**
* | output |
* | --- |
* | "Team" |
*
* @param {Configuration_Capscope_Team1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_capscope_team1 = /** @type {((inputs?: Configuration_Capscope_Team1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Capscope_Team1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_capscope_team1(inputs)
	return en_configuration_capscope_team1(inputs)
});
export { configuration_capscope_team1 as "configuration.capScope.team" }
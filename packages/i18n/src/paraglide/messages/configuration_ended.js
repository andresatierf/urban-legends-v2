/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_EndedInputs */

const en_configuration_ended = /** @type {(inputs: Configuration_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This competition has ended, so its configuration is read-only.`)
};

const pt_configuration_ended = /** @type {(inputs: Configuration_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta competição terminou, por isso a configuração é só de leitura.`)
};

/**
* | output |
* | --- |
* | "This competition has ended, so its configuration is read-only." |
*
* @param {Configuration_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_ended = /** @type {((inputs?: Configuration_EndedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_EndedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_ended(inputs)
	return en_configuration_ended(inputs)
});
export { configuration_ended as "configuration.ended" }
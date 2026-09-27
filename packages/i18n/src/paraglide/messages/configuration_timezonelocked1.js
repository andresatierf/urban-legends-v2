/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Timezonelocked1Inputs */

const en_configuration_timezonelocked1 = /** @type {(inputs: Configuration_Timezonelocked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The time zone can only change while the competition is a draft.`)
};

const pt_configuration_timezonelocked1 = /** @type {(inputs: Configuration_Timezonelocked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O fuso horário só pode mudar enquanto a competição é um rascunho.`)
};

/**
* | output |
* | --- |
* | "The time zone can only change while the competition is a draft." |
*
* @param {Configuration_Timezonelocked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_timezonelocked1 = /** @type {((inputs?: Configuration_Timezonelocked1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Timezonelocked1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_timezonelocked1(inputs)
	return en_configuration_timezonelocked1(inputs)
});
export { configuration_timezonelocked1 as "configuration.timezoneLocked" }
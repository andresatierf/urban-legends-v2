/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Statusregistration1Inputs */

const en_competition_statusregistration1 = /** @type {(inputs: Competition_Statusregistration1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration open`)
};

const pt_competition_statusregistration1 = /** @type {(inputs: Competition_Statusregistration1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inscrições abertas`)
};

/**
* | output |
* | --- |
* | "Registration open" |
*
* @param {Competition_Statusregistration1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_statusregistration1 = /** @type {((inputs?: Competition_Statusregistration1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Statusregistration1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_statusregistration1(inputs)
	return en_competition_statusregistration1(inputs)
});
export { competition_statusregistration1 as "competition.statusRegistration" }
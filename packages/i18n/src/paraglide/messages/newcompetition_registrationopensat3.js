/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Registrationopensat3Inputs */

const en_newcompetition_registrationopensat3 = /** @type {(inputs: Newcompetition_Registrationopensat3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration opens`)
};

const pt_newcompetition_registrationopensat3 = /** @type {(inputs: Newcompetition_Registrationopensat3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inscrições abrem`)
};

/**
* | output |
* | --- |
* | "Registration opens" |
*
* @param {Newcompetition_Registrationopensat3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_registrationopensat3 = /** @type {((inputs?: Newcompetition_Registrationopensat3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Registrationopensat3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_registrationopensat3(inputs)
	return en_newcompetition_registrationopensat3(inputs)
});
export { newcompetition_registrationopensat3 as "newCompetition.registrationOpensAt" }
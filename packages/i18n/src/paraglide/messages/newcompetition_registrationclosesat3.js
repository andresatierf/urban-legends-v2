/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Registrationclosesat3Inputs */

const en_newcompetition_registrationclosesat3 = /** @type {(inputs: Newcompetition_Registrationclosesat3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration closes`)
};

const pt_newcompetition_registrationclosesat3 = /** @type {(inputs: Newcompetition_Registrationclosesat3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inscrições fecham`)
};

/**
* | output |
* | --- |
* | "Registration closes" |
*
* @param {Newcompetition_Registrationclosesat3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_registrationclosesat3 = /** @type {((inputs?: Newcompetition_Registrationclosesat3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Registrationclosesat3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_registrationclosesat3(inputs)
	return en_newcompetition_registrationclosesat3(inputs)
});
export { newcompetition_registrationclosesat3 as "newCompetition.registrationClosesAt" }
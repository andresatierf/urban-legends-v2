/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Switchcompetition1Inputs */

const en_shell_switchcompetition1 = /** @type {(inputs: Shell_Switchcompetition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Switch competition`)
};

const pt_shell_switchcompetition1 = /** @type {(inputs: Shell_Switchcompetition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mudar de competição`)
};

/**
* | output |
* | --- |
* | "Switch competition" |
*
* @param {Shell_Switchcompetition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_switchcompetition1 = /** @type {((inputs?: Shell_Switchcompetition1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Switchcompetition1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_switchcompetition1(inputs)
	return en_shell_switchcompetition1(inputs)
});
export { shell_switchcompetition1 as "shell.switchCompetition" }
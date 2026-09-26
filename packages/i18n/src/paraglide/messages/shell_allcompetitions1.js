/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Allcompetitions1Inputs */

const en_shell_allcompetitions1 = /** @type {(inputs: Shell_Allcompetitions1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`All competitions`)
};

const pt_shell_allcompetitions1 = /** @type {(inputs: Shell_Allcompetitions1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todas as competições`)
};

/**
* | output |
* | --- |
* | "All competitions" |
*
* @param {Shell_Allcompetitions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_allcompetitions1 = /** @type {((inputs?: Shell_Allcompetitions1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Allcompetitions1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_allcompetitions1(inputs)
	return en_shell_allcompetitions1(inputs)
});
export { shell_allcompetitions1 as "shell.allCompetitions" }
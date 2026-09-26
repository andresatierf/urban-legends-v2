/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Gohome1Inputs */

const en_shell_gohome1 = /** @type {(inputs: Shell_Gohome1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Go to Home`)
};

const pt_shell_gohome1 = /** @type {(inputs: Shell_Gohome1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ir para o Início`)
};

/**
* | output |
* | --- |
* | "Go to Home" |
*
* @param {Shell_Gohome1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_gohome1 = /** @type {((inputs?: Shell_Gohome1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Gohome1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_gohome1(inputs)
	return en_shell_gohome1(inputs)
});
export { shell_gohome1 as "shell.goHome" }
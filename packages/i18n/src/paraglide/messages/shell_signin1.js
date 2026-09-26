/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Signin1Inputs */

const en_shell_signin1 = /** @type {(inputs: Shell_Signin1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sign in`)
};

const pt_shell_signin1 = /** @type {(inputs: Shell_Signin1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Iniciar sessão`)
};

/**
* | output |
* | --- |
* | "Sign in" |
*
* @param {Shell_Signin1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_signin1 = /** @type {((inputs?: Shell_Signin1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Signin1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_signin1(inputs)
	return en_shell_signin1(inputs)
});
export { shell_signin1 as "shell.signIn" }
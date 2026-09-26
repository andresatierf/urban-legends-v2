/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Notfoundbody2Inputs */

const en_shell_notfoundbody2 = /** @type {(inputs: Shell_Notfoundbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That screen doesn't exist.`)
};

const pt_shell_notfoundbody2 = /** @type {(inputs: Shell_Notfoundbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esse ecrã não existe.`)
};

/**
* | output |
* | --- |
* | "That screen doesn't exist." |
*
* @param {Shell_Notfoundbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_notfoundbody2 = /** @type {((inputs?: Shell_Notfoundbody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Notfoundbody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_notfoundbody2(inputs)
	return en_shell_notfoundbody2(inputs)
});
export { shell_notfoundbody2 as "shell.notFoundBody" }
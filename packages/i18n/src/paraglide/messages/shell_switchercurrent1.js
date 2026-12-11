/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Switchercurrent1Inputs */

const en_shell_switchercurrent1 = /** @type {(inputs: Shell_Switchercurrent1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Switch competition, current:`)
};

const pt_shell_switchercurrent1 = /** @type {(inputs: Shell_Switchercurrent1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mudar de competição, atual:`)
};

/**
* | output |
* | --- |
* | "Switch competition, current:" |
*
* @param {Shell_Switchercurrent1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_switchercurrent1 = /** @type {((inputs?: Shell_Switchercurrent1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Switchercurrent1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_switchercurrent1(inputs)
	return en_shell_switchercurrent1(inputs)
});
export { shell_switchercurrent1 as "shell.switcherCurrent" }
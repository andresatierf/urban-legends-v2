/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Shell_Switchercurrent1Inputs */

const en_shell_switchercurrent1 = /** @type {(inputs: Shell_Switchercurrent1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Switch competition, current: ${i?.name}`)
};

const pt_shell_switchercurrent1 = /** @type {(inputs: Shell_Switchercurrent1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Mudar de competição, atual: ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Switch competition, current: {name}" |
*
* @param {Shell_Switchercurrent1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_switchercurrent1 = /** @type {((inputs: Shell_Switchercurrent1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Switchercurrent1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_switchercurrent1(inputs)
	return en_shell_switchercurrent1(inputs)
});
export { shell_switchercurrent1 as "shell.switcherCurrent" }
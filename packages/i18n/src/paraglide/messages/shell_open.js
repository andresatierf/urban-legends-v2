/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_OpenInputs */

const en_shell_open = /** @type {(inputs: Shell_OpenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open`)
};

const pt_shell_open = /** @type {(inputs: Shell_OpenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abertas`)
};

/**
* | output |
* | --- |
* | "Open" |
*
* @param {Shell_OpenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_open = /** @type {((inputs?: Shell_OpenInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_OpenInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_open(inputs)
	return en_shell_open(inputs)
});
export { shell_open as "shell.open" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_EntryInputs */

const en_shell_entry = /** @type {(inputs: Shell_EntryInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry`)
};

const pt_shell_entry = /** @type {(inputs: Shell_EntryInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo`)
};

/**
* | output |
* | --- |
* | "Entry" |
*
* @param {Shell_EntryInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_entry = /** @type {((inputs?: Shell_EntryInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_EntryInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_entry(inputs)
	return en_shell_entry(inputs)
});
export { shell_entry as "shell.entry" }
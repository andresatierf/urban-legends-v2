/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_SectionsInputs */

const en_shell_sections = /** @type {(inputs: Shell_SectionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sections`)
};

const pt_shell_sections = /** @type {(inputs: Shell_SectionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Secções`)
};

/**
* | output |
* | --- |
* | "Sections" |
*
* @param {Shell_SectionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_sections = /** @type {((inputs?: Shell_SectionsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_SectionsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_sections(inputs)
	return en_shell_sections(inputs)
});
export { shell_sections as "shell.sections" }
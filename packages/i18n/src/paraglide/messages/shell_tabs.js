/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_TabsInputs */

const en_shell_tabs = /** @type {(inputs: Shell_TabsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tabs`)
};

const pt_shell_tabs = /** @type {(inputs: Shell_TabsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Separadores`)
};

/**
* | output |
* | --- |
* | "Tabs" |
*
* @param {Shell_TabsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_tabs = /** @type {((inputs?: Shell_TabsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_TabsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_tabs(inputs)
	return en_shell_tabs(inputs)
});
export { shell_tabs as "shell.tabs" }
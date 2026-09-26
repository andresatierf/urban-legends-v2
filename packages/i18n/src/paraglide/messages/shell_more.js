/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_MoreInputs */

const en_shell_more = /** @type {(inputs: Shell_MoreInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`More`)
};

const pt_shell_more = /** @type {(inputs: Shell_MoreInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mais`)
};

/**
* | output |
* | --- |
* | "More" |
*
* @param {Shell_MoreInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_more = /** @type {((inputs?: Shell_MoreInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_MoreInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_more(inputs)
	return en_shell_more(inputs)
});
export { shell_more as "shell.more" }
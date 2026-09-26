/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_DraftsInputs */

const en_shell_drafts = /** @type {(inputs: Shell_DraftsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Drafts`)
};

const pt_shell_drafts = /** @type {(inputs: Shell_DraftsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rascunhos`)
};

/**
* | output |
* | --- |
* | "Drafts" |
*
* @param {Shell_DraftsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_drafts = /** @type {((inputs?: Shell_DraftsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_DraftsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_drafts(inputs)
	return en_shell_drafts(inputs)
});
export { shell_drafts as "shell.drafts" }
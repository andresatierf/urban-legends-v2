/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_InboxInputs */

const en_shell_inbox = /** @type {(inputs: Shell_InboxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inbox`)
};

const pt_shell_inbox = /** @type {(inputs: Shell_InboxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Caixa de entrada`)
};

/**
* | output |
* | --- |
* | "Inbox" |
*
* @param {Shell_InboxInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_inbox = /** @type {((inputs?: Shell_InboxInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_InboxInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_inbox(inputs)
	return en_shell_inbox(inputs)
});
export { shell_inbox as "shell.inbox" }
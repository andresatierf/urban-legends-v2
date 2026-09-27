/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Shell_Inboxunread1Inputs */

const en_shell_inboxunread1 = /** @type {(inputs: Shell_Inboxunread1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Inbox, ${i?.count} unread`)
};

const pt_shell_inboxunread1 = /** @type {(inputs: Shell_Inboxunread1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Caixa de entrada, ${i?.count} por ler`)
};

/**
* | output |
* | --- |
* | "Inbox, {count} unread" |
*
* @param {Shell_Inboxunread1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_inboxunread1 = /** @type {((inputs: Shell_Inboxunread1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Inboxunread1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_inboxunread1(inputs)
	return en_shell_inboxunread1(inputs)
});
export { shell_inboxunread1 as "shell.inboxUnread" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Inbox_UnreadInputs */

const en_inbox_unread = /** @type {(inputs: Inbox_UnreadInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unread`)
};

const pt_inbox_unread = /** @type {(inputs: Inbox_UnreadInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Por ler`)
};

/**
* | output |
* | --- |
* | "Unread" |
*
* @param {Inbox_UnreadInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_unread = /** @type {((inputs?: Inbox_UnreadInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_UnreadInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_unread(inputs)
	return en_inbox_unread(inputs)
});
export { inbox_unread as "inbox.unread" }
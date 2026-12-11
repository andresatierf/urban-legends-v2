/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Inbox_NoneInputs */

const en_inbox_none = /** @type {(inputs: Inbox_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No notifications yet. Updates about your teams, entries and competitions show up here.`)
};

const pt_inbox_none = /** @type {(inputs: Inbox_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem notificações. As novidades sobre as tuas equipas, registos e competições aparecem aqui.`)
};

/**
* | output |
* | --- |
* | "No notifications yet. Updates about your teams, entries and competitions show up here." |
*
* @param {Inbox_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_none = /** @type {((inputs?: Inbox_NoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_NoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_none(inputs)
	return en_inbox_none(inputs)
});
export { inbox_none as "inbox.none" }
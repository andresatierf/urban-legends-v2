/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Inbox_Emptytitle1Inputs */

const en_inbox_emptytitle1 = /** @type {(inputs: Inbox_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No notifications yet`)
};

const pt_inbox_emptytitle1 = /** @type {(inputs: Inbox_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem notificações`)
};

/**
* | output |
* | --- |
* | "No notifications yet" |
*
* @param {Inbox_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_emptytitle1 = /** @type {((inputs?: Inbox_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_emptytitle1(inputs)
	return en_inbox_emptytitle1(inputs)
});
export { inbox_emptytitle1 as "inbox.emptyTitle" }
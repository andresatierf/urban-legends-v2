/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Inbox_Emptybody1Inputs */

const en_inbox_emptybody1 = /** @type {(inputs: Inbox_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Updates about your teams, entries and competitions will show up here.`)
};

const pt_inbox_emptybody1 = /** @type {(inputs: Inbox_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As novidades sobre as tuas equipas, registos e competições vão aparecer aqui.`)
};

/**
* | output |
* | --- |
* | "Updates about your teams, entries and competitions will show up here." |
*
* @param {Inbox_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_emptybody1 = /** @type {((inputs?: Inbox_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_emptybody1(inputs)
	return en_inbox_emptybody1(inputs)
});
export { inbox_emptybody1 as "inbox.emptyBody" }
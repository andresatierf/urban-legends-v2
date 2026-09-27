/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Inbox_Justnow1Inputs */

const en_inbox_justnow1 = /** @type {(inputs: Inbox_Justnow1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Just now`)
};

const pt_inbox_justnow1 = /** @type {(inputs: Inbox_Justnow1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Agora mesmo`)
};

/**
* | output |
* | --- |
* | "Just now" |
*
* @param {Inbox_Justnow1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_justnow1 = /** @type {((inputs?: Inbox_Justnow1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_Justnow1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_justnow1(inputs)
	return en_inbox_justnow1(inputs)
});
export { inbox_justnow1 as "inbox.justNow" }
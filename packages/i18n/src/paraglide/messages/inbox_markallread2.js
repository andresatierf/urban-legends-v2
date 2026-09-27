/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Inbox_Markallread2Inputs */

const en_inbox_markallread2 = /** @type {(inputs: Inbox_Markallread2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mark all read`)
};

const pt_inbox_markallread2 = /** @type {(inputs: Inbox_Markallread2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Marcar tudo como lido`)
};

/**
* | output |
* | --- |
* | "Mark all read" |
*
* @param {Inbox_Markallread2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_markallread2 = /** @type {((inputs?: Inbox_Markallread2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_Markallread2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_markallread2(inputs)
	return en_inbox_markallread2(inputs)
});
export { inbox_markallread2 as "inbox.markAllRead" }
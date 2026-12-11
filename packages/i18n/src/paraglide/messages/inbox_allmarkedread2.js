/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Inbox_Allmarkedread2Inputs */

const en_inbox_allmarkedread2 = /** @type {(inputs: Inbox_Allmarkedread2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`All marked read`)
};

const pt_inbox_allmarkedread2 = /** @type {(inputs: Inbox_Allmarkedread2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tudo marcado como lido`)
};

/**
* | output |
* | --- |
* | "All marked read" |
*
* @param {Inbox_Allmarkedread2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_allmarkedread2 = /** @type {((inputs?: Inbox_Allmarkedread2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_Allmarkedread2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_allmarkedread2(inputs)
	return en_inbox_allmarkedread2(inputs)
});
export { inbox_allmarkedread2 as "inbox.allMarkedRead" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Inbox_Showmore1Inputs */

const en_inbox_showmore1 = /** @type {(inputs: Inbox_Showmore1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show more`)
};

const pt_inbox_showmore1 = /** @type {(inputs: Inbox_Showmore1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mostrar mais`)
};

/**
* | output |
* | --- |
* | "Show more" |
*
* @param {Inbox_Showmore1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const inbox_showmore1 = /** @type {((inputs?: Inbox_Showmore1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Inbox_Showmore1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_inbox_showmore1(inputs)
	return en_inbox_showmore1(inputs)
});
export { inbox_showmore1 as "inbox.showMore" }
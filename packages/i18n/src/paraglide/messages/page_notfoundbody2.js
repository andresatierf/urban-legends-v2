/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Page_Notfoundbody2Inputs */

const en_page_notfoundbody2 = /** @type {(inputs: Page_Notfoundbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This page doesn't exist, or you can't see it.`)
};

const pt_page_notfoundbody2 = /** @type {(inputs: Page_Notfoundbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta página não existe ou não a podes ver.`)
};

/**
* | output |
* | --- |
* | "This page doesn't exist, or you can't see it." |
*
* @param {Page_Notfoundbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const page_notfoundbody2 = /** @type {((inputs?: Page_Notfoundbody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Page_Notfoundbody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_page_notfoundbody2(inputs)
	return en_page_notfoundbody2(inputs)
});
export { page_notfoundbody2 as "page.notFoundBody" }
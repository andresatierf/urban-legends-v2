/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Page_Notfoundtitle2Inputs */

const en_page_notfoundtitle2 = /** @type {(inputs: Page_Notfoundtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Page not found`)
};

const pt_page_notfoundtitle2 = /** @type {(inputs: Page_Notfoundtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Página não encontrada`)
};

/**
* | output |
* | --- |
* | "Page not found" |
*
* @param {Page_Notfoundtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const page_notfoundtitle2 = /** @type {((inputs?: Page_Notfoundtitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Page_Notfoundtitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_page_notfoundtitle2(inputs)
	return en_page_notfoundtitle2(inputs)
});
export { page_notfoundtitle2 as "page.notFoundTitle" }
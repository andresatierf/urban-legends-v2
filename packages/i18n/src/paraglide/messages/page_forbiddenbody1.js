/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Page_Forbiddenbody1Inputs */

const en_page_forbiddenbody1 = /** @type {(inputs: Page_Forbiddenbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your roles in this competition don't include this section.`)
};

const pt_page_forbiddenbody1 = /** @type {(inputs: Page_Forbiddenbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As tuas funções nesta competição não incluem esta secção.`)
};

/**
* | output |
* | --- |
* | "Your roles in this competition don't include this section." |
*
* @param {Page_Forbiddenbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const page_forbiddenbody1 = /** @type {((inputs?: Page_Forbiddenbody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Page_Forbiddenbody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_page_forbiddenbody1(inputs)
	return en_page_forbiddenbody1(inputs)
});
export { page_forbiddenbody1 as "page.forbiddenBody" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Page_Forbiddentitle1Inputs */

const en_page_forbiddentitle1 = /** @type {(inputs: Page_Forbiddentitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You can't open this page`)
};

const pt_page_forbiddentitle1 = /** @type {(inputs: Page_Forbiddentitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não podes abrir esta página`)
};

/**
* | output |
* | --- |
* | "You can't open this page" |
*
* @param {Page_Forbiddentitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const page_forbiddentitle1 = /** @type {((inputs?: Page_Forbiddentitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Page_Forbiddentitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_page_forbiddentitle1(inputs)
	return en_page_forbiddentitle1(inputs)
});
export { page_forbiddentitle1 as "page.forbiddenTitle" }
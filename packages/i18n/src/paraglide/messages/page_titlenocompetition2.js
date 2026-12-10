/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ page: NonNullable<unknown> }} Page_Titlenocompetition2Inputs */

const en_page_titlenocompetition2 = /** @type {(inputs: Page_Titlenocompetition2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.page} · Urban Legends`)
};

const pt_page_titlenocompetition2 = /** @type {(inputs: Page_Titlenocompetition2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.page} · Urban Legends`)
};

/**
* | output |
* | --- |
* | "{page} · Urban Legends" |
*
* @param {Page_Titlenocompetition2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const page_titlenocompetition2 = /** @type {((inputs: Page_Titlenocompetition2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Page_Titlenocompetition2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_page_titlenocompetition2(inputs)
	return en_page_titlenocompetition2(inputs)
});
export { page_titlenocompetition2 as "page.titleNoCompetition" }
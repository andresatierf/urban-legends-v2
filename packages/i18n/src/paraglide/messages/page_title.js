/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ page: NonNullable<unknown>, competition: NonNullable<unknown> }} Page_TitleInputs */

const en_page_title = /** @type {(inputs: Page_TitleInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.page} · ${i?.competition} · Urban Legends`)
};

const pt_page_title = /** @type {(inputs: Page_TitleInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.page} · ${i?.competition} · Urban Legends`)
};

/**
* | output |
* | --- |
* | "{page} · {competition} · Urban Legends" |
*
* @param {Page_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const page_title = /** @type {((inputs: Page_TitleInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Page_TitleInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_page_title(inputs)
	return en_page_title(inputs)
});
export { page_title as "page.title" }
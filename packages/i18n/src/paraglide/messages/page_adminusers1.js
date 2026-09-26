/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Page_Adminusers1Inputs */

const en_page_adminusers1 = /** @type {(inputs: Page_Adminusers1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Users`)
};

const pt_page_adminusers1 = /** @type {(inputs: Page_Adminusers1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Utilizadores`)
};

/**
* | output |
* | --- |
* | "Users" |
*
* @param {Page_Adminusers1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const page_adminusers1 = /** @type {((inputs?: Page_Adminusers1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Page_Adminusers1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_page_adminusers1(inputs)
	return en_page_adminusers1(inputs)
});
export { page_adminusers1 as "page.adminUsers" }
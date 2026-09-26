/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Page_Newcompetition1Inputs */

const en_page_newcompetition1 = /** @type {(inputs: Page_Newcompetition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`New competition`)
};

const pt_page_newcompetition1 = /** @type {(inputs: Page_Newcompetition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nova competição`)
};

/**
* | output |
* | --- |
* | "New competition" |
*
* @param {Page_Newcompetition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const page_newcompetition1 = /** @type {((inputs?: Page_Newcompetition1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Page_Newcompetition1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_page_newcompetition1(inputs)
	return en_page_newcompetition1(inputs)
});
export { page_newcompetition1 as "page.newCompetition" }
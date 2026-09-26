/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Language_PtInputs */

const en_language_pt = /** @type {(inputs: Language_PtInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Português`)
};

const pt_language_pt = /** @type {(inputs: Language_PtInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Português`)
};

/**
* | output |
* | --- |
* | "Português" |
*
* @param {Language_PtInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const language_pt = /** @type {((inputs?: Language_PtInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Language_PtInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_language_pt(inputs)
	return en_language_pt(inputs)
});
export { language_pt as "language.pt" }
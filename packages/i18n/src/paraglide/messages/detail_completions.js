/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_CompletionsInputs */

const en_detail_completions = /** @type {(inputs: Detail_CompletionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completions per team`)
};

const pt_detail_completions = /** @type {(inputs: Detail_CompletionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conclusões por equipa`)
};

/**
* | output |
* | --- |
* | "Completions per team" |
*
* @param {Detail_CompletionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_completions = /** @type {((inputs?: Detail_CompletionsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_CompletionsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_completions(inputs)
	return en_detail_completions(inputs)
});
export { detail_completions as "detail.completions" }
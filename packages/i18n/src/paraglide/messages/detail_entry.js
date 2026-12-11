/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_EntryInputs */

const en_detail_entry = /** @type {(inputs: Detail_EntryInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry`)
};

const pt_detail_entry = /** @type {(inputs: Detail_EntryInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo`)
};

/**
* | output |
* | --- |
* | "Entry" |
*
* @param {Detail_EntryInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_entry = /** @type {((inputs?: Detail_EntryInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_EntryInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_entry(inputs)
	return en_detail_entry(inputs)
});
export { detail_entry as "detail.entry" }
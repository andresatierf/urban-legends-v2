/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_FilterInputs */

const en_entries_filter = /** @type {(inputs: Entries_FilterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show`)
};

const pt_entries_filter = /** @type {(inputs: Entries_FilterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mostrar`)
};

/**
* | output |
* | --- |
* | "Show" |
*
* @param {Entries_FilterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_filter = /** @type {((inputs?: Entries_FilterInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_FilterInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_filter(inputs)
	return en_entries_filter(inputs)
});
export { entries_filter as "entries.filter" }
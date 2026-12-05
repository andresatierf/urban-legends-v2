/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_FilterInputs */

const en_entry_filter = /** @type {(inputs: Entry_FilterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show`)
};

const pt_entry_filter = /** @type {(inputs: Entry_FilterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mostrar`)
};

/**
* | output |
* | --- |
* | "Show" |
*
* @param {Entry_FilterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_filter = /** @type {((inputs?: Entry_FilterInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_FilterInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_filter(inputs)
	return en_entry_filter(inputs)
});
export { entry_filter as "entry.filter" }
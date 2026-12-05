/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Filter_IncompleteInputs */

const en_entry_filter_incomplete = /** @type {(inputs: Entry_Filter_IncompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Incomplete`)
};

const pt_entry_filter_incomplete = /** @type {(inputs: Entry_Filter_IncompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Incompletos`)
};

/**
* | output |
* | --- |
* | "Incomplete" |
*
* @param {Entry_Filter_IncompleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_filter_incomplete = /** @type {((inputs?: Entry_Filter_IncompleteInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Filter_IncompleteInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_filter_incomplete(inputs)
	return en_entry_filter_incomplete(inputs)
});
export { entry_filter_incomplete as "entry.filter.incomplete" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Filter_IncompleteInputs */

const en_entries_filter_incomplete = /** @type {(inputs: Entries_Filter_IncompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Incomplete`)
};

const pt_entries_filter_incomplete = /** @type {(inputs: Entries_Filter_IncompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Incompletos`)
};

/**
* | output |
* | --- |
* | "Incomplete" |
*
* @param {Entries_Filter_IncompleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_filter_incomplete = /** @type {((inputs?: Entries_Filter_IncompleteInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Filter_IncompleteInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_filter_incomplete(inputs)
	return en_entries_filter_incomplete(inputs)
});
export { entries_filter_incomplete as "entries.filter.incomplete" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Filter_RejectedInputs */

const en_entries_filter_rejected = /** @type {(inputs: Entries_Filter_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejected`)
};

const pt_entries_filter_rejected = /** @type {(inputs: Entries_Filter_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitados`)
};

/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Entries_Filter_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_filter_rejected = /** @type {((inputs?: Entries_Filter_RejectedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Filter_RejectedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_filter_rejected(inputs)
	return en_entries_filter_rejected(inputs)
});
export { entries_filter_rejected as "entries.filter.rejected" }
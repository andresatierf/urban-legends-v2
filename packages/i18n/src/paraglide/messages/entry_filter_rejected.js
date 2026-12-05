/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Filter_RejectedInputs */

const en_entry_filter_rejected = /** @type {(inputs: Entry_Filter_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejected`)
};

const pt_entry_filter_rejected = /** @type {(inputs: Entry_Filter_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitados`)
};

/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Entry_Filter_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_filter_rejected = /** @type {((inputs?: Entry_Filter_RejectedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Filter_RejectedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_filter_rejected(inputs)
	return en_entry_filter_rejected(inputs)
});
export { entry_filter_rejected as "entry.filter.rejected" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Filter_PendingInputs */

const en_entry_filter_pending = /** @type {(inputs: Entry_Filter_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending`)
};

const pt_entry_filter_pending = /** @type {(inputs: Entry_Filter_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pendentes`)
};

/**
* | output |
* | --- |
* | "Pending" |
*
* @param {Entry_Filter_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_filter_pending = /** @type {((inputs?: Entry_Filter_PendingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Filter_PendingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_filter_pending(inputs)
	return en_entry_filter_pending(inputs)
});
export { entry_filter_pending as "entry.filter.pending" }
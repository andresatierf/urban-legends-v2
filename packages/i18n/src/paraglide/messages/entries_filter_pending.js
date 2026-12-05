/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Filter_PendingInputs */

const en_entries_filter_pending = /** @type {(inputs: Entries_Filter_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending`)
};

const pt_entries_filter_pending = /** @type {(inputs: Entries_Filter_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pendentes`)
};

/**
* | output |
* | --- |
* | "Pending" |
*
* @param {Entries_Filter_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_filter_pending = /** @type {((inputs?: Entries_Filter_PendingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Filter_PendingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_filter_pending(inputs)
	return en_entries_filter_pending(inputs)
});
export { entries_filter_pending as "entries.filter.pending" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Filter_ApprovedInputs */

const en_entries_filter_approved = /** @type {(inputs: Entries_Filter_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approved`)
};

const pt_entries_filter_approved = /** @type {(inputs: Entries_Filter_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovados`)
};

/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Entries_Filter_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_filter_approved = /** @type {((inputs?: Entries_Filter_ApprovedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Filter_ApprovedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_filter_approved(inputs)
	return en_entries_filter_approved(inputs)
});
export { entries_filter_approved as "entries.filter.approved" }
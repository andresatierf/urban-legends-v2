/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Filter_ApprovedInputs */

const en_entry_filter_approved = /** @type {(inputs: Entry_Filter_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approved`)
};

const pt_entry_filter_approved = /** @type {(inputs: Entry_Filter_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovados`)
};

/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Entry_Filter_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_filter_approved = /** @type {((inputs?: Entry_Filter_ApprovedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Filter_ApprovedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_filter_approved(inputs)
	return en_entry_filter_approved(inputs)
});
export { entry_filter_approved as "entry.filter.approved" }
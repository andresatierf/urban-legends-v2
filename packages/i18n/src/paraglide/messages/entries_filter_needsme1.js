/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Filter_Needsme1Inputs */

const en_entries_filter_needsme1 = /** @type {(inputs: Entries_Filter_Needsme1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Needs me`)
};

const pt_entries_filter_needsme1 = /** @type {(inputs: Entries_Filter_Needsme1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Precisam de mim`)
};

/**
* | output |
* | --- |
* | "Needs me" |
*
* @param {Entries_Filter_Needsme1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_filter_needsme1 = /** @type {((inputs?: Entries_Filter_Needsme1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Filter_Needsme1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_filter_needsme1(inputs)
	return en_entries_filter_needsme1(inputs)
});
export { entries_filter_needsme1 as "entries.filter.needsMe" }
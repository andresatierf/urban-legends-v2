/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Approvedtitle1Inputs */

const en_entry_approvedtitle1 = /** @type {(inputs: Entry_Approvedtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approved entries`)
};

const pt_entry_approvedtitle1 = /** @type {(inputs: Entry_Approvedtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos aprovados`)
};

/**
* | output |
* | --- |
* | "Approved entries" |
*
* @param {Entry_Approvedtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_approvedtitle1 = /** @type {((inputs?: Entry_Approvedtitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Approvedtitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_approvedtitle1(inputs)
	return en_entry_approvedtitle1(inputs)
});
export { entry_approvedtitle1 as "entry.approvedTitle" }
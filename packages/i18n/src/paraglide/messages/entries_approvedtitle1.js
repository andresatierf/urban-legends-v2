/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Approvedtitle1Inputs */

const en_entries_approvedtitle1 = /** @type {(inputs: Entries_Approvedtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approved entries`)
};

const pt_entries_approvedtitle1 = /** @type {(inputs: Entries_Approvedtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos aprovados`)
};

/**
* | output |
* | --- |
* | "Approved entries" |
*
* @param {Entries_Approvedtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_approvedtitle1 = /** @type {((inputs?: Entries_Approvedtitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Approvedtitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_approvedtitle1(inputs)
	return en_entries_approvedtitle1(inputs)
});
export { entries_approvedtitle1 as "entries.approvedTitle" }
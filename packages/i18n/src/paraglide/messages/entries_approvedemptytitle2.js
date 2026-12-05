/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Approvedemptytitle2Inputs */

const en_entries_approvedemptytitle2 = /** @type {(inputs: Entries_Approvedemptytitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No approved entries yet`)
};

const pt_entries_approvedemptytitle2 = /** @type {(inputs: Entries_Approvedemptytitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem registos aprovados`)
};

/**
* | output |
* | --- |
* | "No approved entries yet" |
*
* @param {Entries_Approvedemptytitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_approvedemptytitle2 = /** @type {((inputs?: Entries_Approvedemptytitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Approvedemptytitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_approvedemptytitle2(inputs)
	return en_entries_approvedemptytitle2(inputs)
});
export { entries_approvedemptytitle2 as "entries.approvedEmptyTitle" }
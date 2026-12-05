/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Approvedemptytitle2Inputs */

const en_entry_approvedemptytitle2 = /** @type {(inputs: Entry_Approvedemptytitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No approved entries yet`)
};

const pt_entry_approvedemptytitle2 = /** @type {(inputs: Entry_Approvedemptytitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem registos aprovados`)
};

/**
* | output |
* | --- |
* | "No approved entries yet" |
*
* @param {Entry_Approvedemptytitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_approvedemptytitle2 = /** @type {((inputs?: Entry_Approvedemptytitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Approvedemptytitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_approvedemptytitle2(inputs)
	return en_entry_approvedemptytitle2(inputs)
});
export { entry_approvedemptytitle2 as "entry.approvedEmptyTitle" }
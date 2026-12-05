/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Status_RejectedInputs */

const en_entry_status_rejected = /** @type {(inputs: Entry_Status_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejected`)
};

const pt_entry_status_rejected = /** @type {(inputs: Entry_Status_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitado`)
};

/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Entry_Status_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_status_rejected = /** @type {((inputs?: Entry_Status_RejectedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Status_RejectedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_status_rejected(inputs)
	return en_entry_status_rejected(inputs)
});
export { entry_status_rejected as "entry.status.rejected" }
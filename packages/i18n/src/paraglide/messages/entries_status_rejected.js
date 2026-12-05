/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Status_RejectedInputs */

const en_entries_status_rejected = /** @type {(inputs: Entries_Status_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejected`)
};

const pt_entries_status_rejected = /** @type {(inputs: Entries_Status_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitado`)
};

/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Entries_Status_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_status_rejected = /** @type {((inputs?: Entries_Status_RejectedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Status_RejectedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_status_rejected(inputs)
	return en_entries_status_rejected(inputs)
});
export { entries_status_rejected as "entries.status.rejected" }
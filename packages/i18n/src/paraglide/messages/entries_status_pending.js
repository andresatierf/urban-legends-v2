/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Status_PendingInputs */

const en_entries_status_pending = /** @type {(inputs: Entries_Status_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending review`)
};

const pt_entries_status_pending = /** @type {(inputs: Entries_Status_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A aguardar revisão`)
};

/**
* | output |
* | --- |
* | "Pending review" |
*
* @param {Entries_Status_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_status_pending = /** @type {((inputs?: Entries_Status_PendingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Status_PendingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_status_pending(inputs)
	return en_entries_status_pending(inputs)
});
export { entries_status_pending as "entries.status.pending" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Status_PendingInputs */

const en_entry_status_pending = /** @type {(inputs: Entry_Status_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending review`)
};

const pt_entry_status_pending = /** @type {(inputs: Entry_Status_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A aguardar revisão`)
};

/**
* | output |
* | --- |
* | "Pending review" |
*
* @param {Entry_Status_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_status_pending = /** @type {((inputs?: Entry_Status_PendingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Status_PendingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_status_pending(inputs)
	return en_entry_status_pending(inputs)
});
export { entry_status_pending as "entry.status.pending" }
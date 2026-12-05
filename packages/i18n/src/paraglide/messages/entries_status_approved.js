/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Status_ApprovedInputs */

const en_entries_status_approved = /** @type {(inputs: Entries_Status_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approved`)
};

const pt_entries_status_approved = /** @type {(inputs: Entries_Status_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovado`)
};

/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Entries_Status_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_status_approved = /** @type {((inputs?: Entries_Status_ApprovedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Status_ApprovedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_status_approved(inputs)
	return en_entries_status_approved(inputs)
});
export { entries_status_approved as "entries.status.approved" }
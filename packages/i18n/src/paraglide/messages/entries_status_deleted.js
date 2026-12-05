/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Status_DeletedInputs */

const en_entries_status_deleted = /** @type {(inputs: Entries_Status_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Deleted`)
};

const pt_entries_status_deleted = /** @type {(inputs: Entries_Status_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eliminado`)
};

/**
* | output |
* | --- |
* | "Deleted" |
*
* @param {Entries_Status_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_status_deleted = /** @type {((inputs?: Entries_Status_DeletedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Status_DeletedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_status_deleted(inputs)
	return en_entries_status_deleted(inputs)
});
export { entries_status_deleted as "entries.status.deleted" }
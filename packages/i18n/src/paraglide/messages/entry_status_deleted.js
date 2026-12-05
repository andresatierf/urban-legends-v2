/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Status_DeletedInputs */

const en_entry_status_deleted = /** @type {(inputs: Entry_Status_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Deleted`)
};

const pt_entry_status_deleted = /** @type {(inputs: Entry_Status_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eliminado`)
};

/**
* | output |
* | --- |
* | "Deleted" |
*
* @param {Entry_Status_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_status_deleted = /** @type {((inputs?: Entry_Status_DeletedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Status_DeletedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_status_deleted(inputs)
	return en_entry_status_deleted(inputs)
});
export { entry_status_deleted as "entry.status.deleted" }
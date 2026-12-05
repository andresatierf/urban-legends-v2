/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Status_IncompleteInputs */

const en_entry_status_incomplete = /** @type {(inputs: Entry_Status_IncompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Incomplete`)
};

const pt_entry_status_incomplete = /** @type {(inputs: Entry_Status_IncompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Incompleto`)
};

/**
* | output |
* | --- |
* | "Incomplete" |
*
* @param {Entry_Status_IncompleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_status_incomplete = /** @type {((inputs?: Entry_Status_IncompleteInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Status_IncompleteInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_status_incomplete(inputs)
	return en_entry_status_incomplete(inputs)
});
export { entry_status_incomplete as "entry.status.incomplete" }
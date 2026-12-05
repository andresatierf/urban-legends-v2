/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Status_IncompleteInputs */

const en_entries_status_incomplete = /** @type {(inputs: Entries_Status_IncompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Incomplete`)
};

const pt_entries_status_incomplete = /** @type {(inputs: Entries_Status_IncompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Incompleto`)
};

/**
* | output |
* | --- |
* | "Incomplete" |
*
* @param {Entries_Status_IncompleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_status_incomplete = /** @type {((inputs?: Entries_Status_IncompleteInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Status_IncompleteInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_status_incomplete(inputs)
	return en_entries_status_incomplete(inputs)
});
export { entries_status_incomplete as "entries.status.incomplete" }
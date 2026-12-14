/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_FulfilledInputs */

const en_entry_fulfilled = /** @type {(inputs: Entry_FulfilledInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirmed`)
};

const pt_entry_fulfilled = /** @type {(inputs: Entry_FulfilledInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirmada`)
};

/**
* | output |
* | --- |
* | "Confirmed" |
*
* @param {Entry_FulfilledInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_fulfilled = /** @type {((inputs?: Entry_FulfilledInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_FulfilledInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_fulfilled(inputs)
	return en_entry_fulfilled(inputs)
});
export { entry_fulfilled as "entry.fulfilled" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_FulfilledInputs */

const en_entries_fulfilled = /** @type {(inputs: Entries_FulfilledInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fulfilled`)
};

const pt_entries_fulfilled = /** @type {(inputs: Entries_FulfilledInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completa`)
};

/**
* | output |
* | --- |
* | "Fulfilled" |
*
* @param {Entries_FulfilledInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_fulfilled = /** @type {((inputs?: Entries_FulfilledInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_FulfilledInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_fulfilled(inputs)
	return en_entries_fulfilled(inputs)
});
export { entries_fulfilled as "entries.fulfilled" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Occurredat1Inputs */

const en_entries_occurredat1 = /** @type {(inputs: Entries_Occurredat1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`When it happened`)
};

const pt_entries_occurredat1 = /** @type {(inputs: Entries_Occurredat1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quando aconteceu`)
};

/**
* | output |
* | --- |
* | "When it happened" |
*
* @param {Entries_Occurredat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_occurredat1 = /** @type {((inputs?: Entries_Occurredat1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Occurredat1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_occurredat1(inputs)
	return en_entries_occurredat1(inputs)
});
export { entries_occurredat1 as "entries.occurredAt" }
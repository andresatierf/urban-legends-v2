/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Occurredat1Inputs */

const en_entry_occurredat1 = /** @type {(inputs: Entry_Occurredat1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`When it happened`)
};

const pt_entry_occurredat1 = /** @type {(inputs: Entry_Occurredat1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quando aconteceu`)
};

/**
* | output |
* | --- |
* | "When it happened" |
*
* @param {Entry_Occurredat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_occurredat1 = /** @type {((inputs?: Entry_Occurredat1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Occurredat1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_occurredat1(inputs)
	return en_entry_occurredat1(inputs)
});
export { entry_occurredat1 as "entry.occurredAt" }
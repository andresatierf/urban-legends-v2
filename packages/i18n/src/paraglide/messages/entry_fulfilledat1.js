/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Entry_Fulfilledat1Inputs */

const en_entry_fulfilledat1 = /** @type {(inputs: Entry_Fulfilledat1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Fulfilled ${i?.date}`)
};

const pt_entry_fulfilledat1 = /** @type {(inputs: Entry_Fulfilledat1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Completou ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Fulfilled {date}" |
*
* @param {Entry_Fulfilledat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_fulfilledat1 = /** @type {((inputs: Entry_Fulfilledat1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Fulfilledat1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_fulfilledat1(inputs)
	return en_entry_fulfilledat1(inputs)
});
export { entry_fulfilledat1 as "entry.fulfilledAt" }
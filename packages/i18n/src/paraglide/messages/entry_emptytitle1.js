/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Emptytitle1Inputs */

const en_entry_emptytitle1 = /** @type {(inputs: Entry_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No entries yet`)
};

const pt_entry_emptytitle1 = /** @type {(inputs: Entry_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem registos`)
};

/**
* | output |
* | --- |
* | "No entries yet" |
*
* @param {Entry_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_emptytitle1 = /** @type {((inputs?: Entry_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_emptytitle1(inputs)
	return en_entry_emptytitle1(inputs)
});
export { entry_emptytitle1 as "entry.emptyTitle" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Emptytitle1Inputs */

const en_entries_emptytitle1 = /** @type {(inputs: Entries_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No entries yet`)
};

const pt_entries_emptytitle1 = /** @type {(inputs: Entries_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda não há registos`)
};

/**
* | output |
* | --- |
* | "No entries yet" |
*
* @param {Entries_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_emptytitle1 = /** @type {((inputs?: Entries_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_emptytitle1(inputs)
	return en_entries_emptytitle1(inputs)
});
export { entries_emptytitle1 as "entries.emptyTitle" }
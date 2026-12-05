/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Deletetitle1Inputs */

const en_entries_deletetitle1 = /** @type {(inputs: Entries_Deletetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Delete this entry?`)
};

const pt_entries_deletetitle1 = /** @type {(inputs: Entries_Deletetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Apagar este registo?`)
};

/**
* | output |
* | --- |
* | "Delete this entry?" |
*
* @param {Entries_Deletetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_deletetitle1 = /** @type {((inputs?: Entries_Deletetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Deletetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_deletetitle1(inputs)
	return en_entries_deletetitle1(inputs)
});
export { entries_deletetitle1 as "entries.deleteTitle" }
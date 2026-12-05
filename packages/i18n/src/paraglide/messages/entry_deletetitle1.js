/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Deletetitle1Inputs */

const en_entry_deletetitle1 = /** @type {(inputs: Entry_Deletetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Delete this entry?`)
};

const pt_entry_deletetitle1 = /** @type {(inputs: Entry_Deletetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Apagar este registo?`)
};

/**
* | output |
* | --- |
* | "Delete this entry?" |
*
* @param {Entry_Deletetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_deletetitle1 = /** @type {((inputs?: Entry_Deletetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Deletetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_deletetitle1(inputs)
	return en_entry_deletetitle1(inputs)
});
export { entry_deletetitle1 as "entry.deleteTitle" }
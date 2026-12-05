/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Savebody1Inputs */

const en_entry_savebody1 = /** @type {(inputs: Entry_Savebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Everyone on the entry sees the change.`)
};

const pt_entry_savebody1 = /** @type {(inputs: Entry_Savebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todos neste registo veem a alteração.`)
};

/**
* | output |
* | --- |
* | "Everyone on the entry sees the change." |
*
* @param {Entry_Savebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_savebody1 = /** @type {((inputs?: Entry_Savebody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Savebody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_savebody1(inputs)
	return en_entry_savebody1(inputs)
});
export { entry_savebody1 as "entry.saveBody" }
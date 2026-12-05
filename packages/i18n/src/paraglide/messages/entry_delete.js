/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_DeleteInputs */

const en_entry_delete = /** @type {(inputs: Entry_DeleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Delete entry`)
};

const pt_entry_delete = /** @type {(inputs: Entry_DeleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Apagar registo`)
};

/**
* | output |
* | --- |
* | "Delete entry" |
*
* @param {Entry_DeleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_delete = /** @type {((inputs?: Entry_DeleteInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_DeleteInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_delete(inputs)
	return en_entry_delete(inputs)
});
export { entry_delete as "entry.delete" }
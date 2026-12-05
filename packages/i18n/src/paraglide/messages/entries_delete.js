/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_DeleteInputs */

const en_entries_delete = /** @type {(inputs: Entries_DeleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Delete entry`)
};

const pt_entries_delete = /** @type {(inputs: Entries_DeleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Apagar registo`)
};

/**
* | output |
* | --- |
* | "Delete entry" |
*
* @param {Entries_DeleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_delete = /** @type {((inputs?: Entries_DeleteInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_DeleteInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_delete(inputs)
	return en_entries_delete(inputs)
});
export { entries_delete as "entries.delete" }
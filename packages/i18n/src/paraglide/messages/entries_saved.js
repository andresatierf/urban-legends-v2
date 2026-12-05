/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_SavedInputs */

const en_entries_saved = /** @type {(inputs: Entries_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry updated.`)
};

const pt_entries_saved = /** @type {(inputs: Entries_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo atualizado.`)
};

/**
* | output |
* | --- |
* | "Entry updated." |
*
* @param {Entries_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_saved = /** @type {((inputs?: Entries_SavedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_SavedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_saved(inputs)
	return en_entries_saved(inputs)
});
export { entries_saved as "entries.saved" }
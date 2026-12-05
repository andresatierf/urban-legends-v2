/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_SavedInputs */

const en_entry_saved = /** @type {(inputs: Entry_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry updated.`)
};

const pt_entry_saved = /** @type {(inputs: Entry_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo atualizado.`)
};

/**
* | output |
* | --- |
* | "Entry updated." |
*
* @param {Entry_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_saved = /** @type {((inputs?: Entry_SavedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_SavedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_saved(inputs)
	return en_entry_saved(inputs)
});
export { entry_saved as "entry.saved" }
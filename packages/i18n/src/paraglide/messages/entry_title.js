/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_TitleInputs */

const en_entry_title = /** @type {(inputs: Entry_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries`)
};

const pt_entry_title = /** @type {(inputs: Entry_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos`)
};

/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Entry_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_title = /** @type {((inputs?: Entry_TitleInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_TitleInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_title(inputs)
	return en_entry_title(inputs)
});
export { entry_title as "entry.title" }
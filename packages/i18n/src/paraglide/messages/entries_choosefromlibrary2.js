/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Choosefromlibrary2Inputs */

const en_entries_choosefromlibrary2 = /** @type {(inputs: Entries_Choosefromlibrary2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Choose from library`)
};

const pt_entries_choosefromlibrary2 = /** @type {(inputs: Entries_Choosefromlibrary2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escolher da galeria`)
};

/**
* | output |
* | --- |
* | "Choose from library" |
*
* @param {Entries_Choosefromlibrary2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_choosefromlibrary2 = /** @type {((inputs?: Entries_Choosefromlibrary2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Choosefromlibrary2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_choosefromlibrary2(inputs)
	return en_entries_choosefromlibrary2(inputs)
});
export { entries_choosefromlibrary2 as "entries.chooseFromLibrary" }
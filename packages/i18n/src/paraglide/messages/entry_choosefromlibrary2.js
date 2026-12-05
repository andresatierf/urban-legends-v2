/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Choosefromlibrary2Inputs */

const en_entry_choosefromlibrary2 = /** @type {(inputs: Entry_Choosefromlibrary2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Choose from library`)
};

const pt_entry_choosefromlibrary2 = /** @type {(inputs: Entry_Choosefromlibrary2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escolher da galeria`)
};

/**
* | output |
* | --- |
* | "Choose from library" |
*
* @param {Entry_Choosefromlibrary2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_choosefromlibrary2 = /** @type {((inputs?: Entry_Choosefromlibrary2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Choosefromlibrary2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_choosefromlibrary2(inputs)
	return en_entry_choosefromlibrary2(inputs)
});
export { entry_choosefromlibrary2 as "entry.chooseFromLibrary" }
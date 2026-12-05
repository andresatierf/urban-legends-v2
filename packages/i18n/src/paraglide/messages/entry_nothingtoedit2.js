/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Nothingtoedit2Inputs */

const en_entry_nothingtoedit2 = /** @type {(inputs: Entry_Nothingtoedit2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`There is nothing for you to edit on this entry.`)
};

const pt_entry_nothingtoedit2 = /** @type {(inputs: Entry_Nothingtoedit2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não tens nada para editar neste registo.`)
};

/**
* | output |
* | --- |
* | "There is nothing for you to edit on this entry." |
*
* @param {Entry_Nothingtoedit2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_nothingtoedit2 = /** @type {((inputs?: Entry_Nothingtoedit2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Nothingtoedit2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_nothingtoedit2(inputs)
	return en_entry_nothingtoedit2(inputs)
});
export { entry_nothingtoedit2 as "entry.nothingToEdit" }
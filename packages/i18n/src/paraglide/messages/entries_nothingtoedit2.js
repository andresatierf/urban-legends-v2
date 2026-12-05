/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Nothingtoedit2Inputs */

const en_entries_nothingtoedit2 = /** @type {(inputs: Entries_Nothingtoedit2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`There is nothing for you to edit on this entry.`)
};

const pt_entries_nothingtoedit2 = /** @type {(inputs: Entries_Nothingtoedit2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não tens nada para editar neste registo.`)
};

/**
* | output |
* | --- |
* | "There is nothing for you to edit on this entry." |
*
* @param {Entries_Nothingtoedit2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_nothingtoedit2 = /** @type {((inputs?: Entries_Nothingtoedit2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Nothingtoedit2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_nothingtoedit2(inputs)
	return en_entries_nothingtoedit2(inputs)
});
export { entries_nothingtoedit2 as "entries.nothingToEdit" }
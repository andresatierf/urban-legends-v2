/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Nothingtofulfil2Inputs */

const en_entry_nothingtofulfil2 = /** @type {(inputs: Entry_Nothingtofulfil2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`There is nothing for you to confirm on this entry.`)
};

const pt_entry_nothingtofulfil2 = /** @type {(inputs: Entry_Nothingtofulfil2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não tens nada para confirmar neste registo.`)
};

/**
* | output |
* | --- |
* | "There is nothing for you to confirm on this entry." |
*
* @param {Entry_Nothingtofulfil2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_nothingtofulfil2 = /** @type {((inputs?: Entry_Nothingtofulfil2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Nothingtofulfil2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_nothingtofulfil2(inputs)
	return en_entry_nothingtofulfil2(inputs)
});
export { entry_nothingtofulfil2 as "entry.nothingToFulfil" }
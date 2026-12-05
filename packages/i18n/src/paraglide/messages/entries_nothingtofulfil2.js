/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Nothingtofulfil2Inputs */

const en_entries_nothingtofulfil2 = /** @type {(inputs: Entries_Nothingtofulfil2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`There is nothing for you to fulfil on this entry.`)
};

const pt_entries_nothingtofulfil2 = /** @type {(inputs: Entries_Nothingtofulfil2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não tens nada para completar neste registo.`)
};

/**
* | output |
* | --- |
* | "There is nothing for you to fulfil on this entry." |
*
* @param {Entries_Nothingtofulfil2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_nothingtofulfil2 = /** @type {((inputs?: Entries_Nothingtofulfil2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Nothingtofulfil2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_nothingtofulfil2(inputs)
	return en_entries_nothingtofulfil2(inputs)
});
export { entries_nothingtofulfil2 as "entries.nothingToFulfil" }
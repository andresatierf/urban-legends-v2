/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Emptyfiltered1Inputs */

const en_entry_emptyfiltered1 = /** @type {(inputs: Entry_Emptyfiltered1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No entries match this filter.`)
};

const pt_entry_emptyfiltered1 = /** @type {(inputs: Entry_Emptyfiltered1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhum registo corresponde a este filtro.`)
};

/**
* | output |
* | --- |
* | "No entries match this filter." |
*
* @param {Entry_Emptyfiltered1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_emptyfiltered1 = /** @type {((inputs?: Entry_Emptyfiltered1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Emptyfiltered1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_emptyfiltered1(inputs)
	return en_entry_emptyfiltered1(inputs)
});
export { entry_emptyfiltered1 as "entry.emptyFiltered" }
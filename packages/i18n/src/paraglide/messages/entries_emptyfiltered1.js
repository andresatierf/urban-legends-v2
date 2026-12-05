/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Emptyfiltered1Inputs */

const en_entries_emptyfiltered1 = /** @type {(inputs: Entries_Emptyfiltered1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No entries match this filter.`)
};

const pt_entries_emptyfiltered1 = /** @type {(inputs: Entries_Emptyfiltered1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhum registo corresponde a este filtro.`)
};

/**
* | output |
* | --- |
* | "No entries match this filter." |
*
* @param {Entries_Emptyfiltered1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_emptyfiltered1 = /** @type {((inputs?: Entries_Emptyfiltered1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Emptyfiltered1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_emptyfiltered1(inputs)
	return en_entries_emptyfiltered1(inputs)
});
export { entries_emptyfiltered1 as "entries.emptyFiltered" }
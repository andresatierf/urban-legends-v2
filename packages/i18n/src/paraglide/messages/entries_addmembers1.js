/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Addmembers1Inputs */

const en_entries_addmembers1 = /** @type {(inputs: Entries_Addmembers1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add members`)
};

const pt_entries_addmembers1 = /** @type {(inputs: Entries_Addmembers1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adicionar membros`)
};

/**
* | output |
* | --- |
* | "Add members" |
*
* @param {Entries_Addmembers1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_addmembers1 = /** @type {((inputs?: Entries_Addmembers1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Addmembers1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_addmembers1(inputs)
	return en_entries_addmembers1(inputs)
});
export { entries_addmembers1 as "entries.addMembers" }
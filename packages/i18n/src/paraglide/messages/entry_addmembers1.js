/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Addmembers1Inputs */

const en_entry_addmembers1 = /** @type {(inputs: Entry_Addmembers1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add members`)
};

const pt_entry_addmembers1 = /** @type {(inputs: Entry_Addmembers1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adicionar membros`)
};

/**
* | output |
* | --- |
* | "Add members" |
*
* @param {Entry_Addmembers1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_addmembers1 = /** @type {((inputs?: Entry_Addmembers1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Addmembers1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_addmembers1(inputs)
	return en_entry_addmembers1(inputs)
});
export { entry_addmembers1 as "entry.addMembers" }
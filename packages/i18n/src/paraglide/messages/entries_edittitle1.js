/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Edittitle1Inputs */

const en_entries_edittitle1 = /** @type {(inputs: Entries_Edittitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Edit entry`)
};

const pt_entries_edittitle1 = /** @type {(inputs: Entries_Edittitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Editar registo`)
};

/**
* | output |
* | --- |
* | "Edit entry" |
*
* @param {Entries_Edittitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_edittitle1 = /** @type {((inputs?: Entries_Edittitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Edittitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_edittitle1(inputs)
	return en_entries_edittitle1(inputs)
});
export { entries_edittitle1 as "entries.editTitle" }
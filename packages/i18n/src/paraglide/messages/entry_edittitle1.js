/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Edittitle1Inputs */

const en_entry_edittitle1 = /** @type {(inputs: Entry_Edittitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Edit entry`)
};

const pt_entry_edittitle1 = /** @type {(inputs: Entry_Edittitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Editar registo`)
};

/**
* | output |
* | --- |
* | "Edit entry" |
*
* @param {Entry_Edittitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_edittitle1 = /** @type {((inputs?: Entry_Edittitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Edittitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_edittitle1(inputs)
	return en_entry_edittitle1(inputs)
});
export { entry_edittitle1 as "entry.editTitle" }
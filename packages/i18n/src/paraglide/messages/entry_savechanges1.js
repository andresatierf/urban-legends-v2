/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Savechanges1Inputs */

const en_entry_savechanges1 = /** @type {(inputs: Entry_Savechanges1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save changes`)
};

const pt_entry_savechanges1 = /** @type {(inputs: Entry_Savechanges1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guardar alterações`)
};

/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Entry_Savechanges1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_savechanges1 = /** @type {((inputs?: Entry_Savechanges1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Savechanges1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_savechanges1(inputs)
	return en_entry_savechanges1(inputs)
});
export { entry_savechanges1 as "entry.saveChanges" }
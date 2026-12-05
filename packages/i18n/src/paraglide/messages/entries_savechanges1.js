/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Savechanges1Inputs */

const en_entries_savechanges1 = /** @type {(inputs: Entries_Savechanges1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save changes`)
};

const pt_entries_savechanges1 = /** @type {(inputs: Entries_Savechanges1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guardar alterações`)
};

/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Entries_Savechanges1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_savechanges1 = /** @type {((inputs?: Entries_Savechanges1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Savechanges1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_savechanges1(inputs)
	return en_entries_savechanges1(inputs)
});
export { entries_savechanges1 as "entries.saveChanges" }
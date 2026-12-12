/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ entry: NonNullable<unknown> }} Entry_Confirmmypartin3Inputs */

const en_entry_confirmmypartin3 = /** @type {(inputs: Entry_Confirmmypartin3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Confirm my part in ${i?.entry}`)
};

const pt_entry_confirmmypartin3 = /** @type {(inputs: Entry_Confirmmypartin3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Confirmar a minha parte em ${i?.entry}`)
};

/**
* | output |
* | --- |
* | "Confirm my part in {entry}" |
*
* @param {Entry_Confirmmypartin3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_confirmmypartin3 = /** @type {((inputs: Entry_Confirmmypartin3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Confirmmypartin3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_confirmmypartin3(inputs)
	return en_entry_confirmmypartin3(inputs)
});
export { entry_confirmmypartin3 as "entry.confirmMyPartIn" }
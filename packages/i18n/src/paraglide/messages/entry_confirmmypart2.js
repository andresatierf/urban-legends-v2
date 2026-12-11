/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Confirmmypart2Inputs */

const en_entry_confirmmypart2 = /** @type {(inputs: Entry_Confirmmypart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirm my part`)
};

const pt_entry_confirmmypart2 = /** @type {(inputs: Entry_Confirmmypart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirmar a minha parte`)
};

/**
* | output |
* | --- |
* | "Confirm my part" |
*
* @param {Entry_Confirmmypart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_confirmmypart2 = /** @type {((inputs?: Entry_Confirmmypart2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Confirmmypart2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_confirmmypart2(inputs)
	return en_entry_confirmmypart2(inputs)
});
export { entry_confirmmypart2 as "entry.confirmMyPart" }
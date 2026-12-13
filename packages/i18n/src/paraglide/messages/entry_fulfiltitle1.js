/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Fulfiltitle1Inputs */

const en_entry_fulfiltitle1 = /** @type {(inputs: Entry_Fulfiltitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirm your part`)
};

const pt_entry_fulfiltitle1 = /** @type {(inputs: Entry_Fulfiltitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirma a tua parte`)
};

/**
* | output |
* | --- |
* | "Confirm your part" |
*
* @param {Entry_Fulfiltitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_fulfiltitle1 = /** @type {((inputs?: Entry_Fulfiltitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Fulfiltitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_fulfiltitle1(inputs)
	return en_entry_fulfiltitle1(inputs)
});
export { entry_fulfiltitle1 as "entry.fulfilTitle" }
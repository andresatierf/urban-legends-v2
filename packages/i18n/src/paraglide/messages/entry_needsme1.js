/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Needsme1Inputs */

const en_entry_needsme1 = /** @type {(inputs: Entry_Needsme1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Needs me`)
};

const pt_entry_needsme1 = /** @type {(inputs: Entry_Needsme1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Precisa de mim`)
};

/**
* | output |
* | --- |
* | "Needs me" |
*
* @param {Entry_Needsme1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_needsme1 = /** @type {((inputs?: Entry_Needsme1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Needsme1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_needsme1(inputs)
	return en_entry_needsme1(inputs)
});
export { entry_needsme1 as "entry.needsMe" }
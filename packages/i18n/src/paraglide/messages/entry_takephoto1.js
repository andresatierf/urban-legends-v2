/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Takephoto1Inputs */

const en_entry_takephoto1 = /** @type {(inputs: Entry_Takephoto1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Take photo`)
};

const pt_entry_takephoto1 = /** @type {(inputs: Entry_Takephoto1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tirar foto`)
};

/**
* | output |
* | --- |
* | "Take photo" |
*
* @param {Entry_Takephoto1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_takephoto1 = /** @type {((inputs?: Entry_Takephoto1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Takephoto1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_takephoto1(inputs)
	return en_entry_takephoto1(inputs)
});
export { entry_takephoto1 as "entry.takePhoto" }
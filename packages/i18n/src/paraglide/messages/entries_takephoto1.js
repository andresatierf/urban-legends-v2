/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Takephoto1Inputs */

const en_entries_takephoto1 = /** @type {(inputs: Entries_Takephoto1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Take photo`)
};

const pt_entries_takephoto1 = /** @type {(inputs: Entries_Takephoto1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tirar foto`)
};

/**
* | output |
* | --- |
* | "Take photo" |
*
* @param {Entries_Takephoto1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_takephoto1 = /** @type {((inputs?: Entries_Takephoto1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Takephoto1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_takephoto1(inputs)
	return en_entries_takephoto1(inputs)
});
export { entries_takephoto1 as "entries.takePhoto" }
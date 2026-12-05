/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Recordcompletion_Note1Inputs */

const en_recordcompletion_note1 = /** @type {(inputs: Recordcompletion_Note1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Note`)
};

const pt_recordcompletion_note1 = /** @type {(inputs: Recordcompletion_Note1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nota`)
};

/**
* | output |
* | --- |
* | "Note" |
*
* @param {Recordcompletion_Note1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const recordcompletion_note1 = /** @type {((inputs?: Recordcompletion_Note1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Recordcompletion_Note1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_recordcompletion_note1(inputs)
	return en_recordcompletion_note1(inputs)
});
export { recordcompletion_note1 as "recordCompletion.note" }
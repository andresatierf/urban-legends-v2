/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ max: NonNullable<unknown> }} Recordcompletion_Noteinvalid2Inputs */

const en_recordcompletion_noteinvalid2 = /** @type {(inputs: Recordcompletion_Noteinvalid2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A note needs 1 to ${i?.max} characters.`)
};

const pt_recordcompletion_noteinvalid2 = /** @type {(inputs: Recordcompletion_Noteinvalid2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A nota tem de ter entre 1 e ${i?.max} caracteres.`)
};

/**
* | output |
* | --- |
* | "A note needs 1 to {max} characters." |
*
* @param {Recordcompletion_Noteinvalid2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const recordcompletion_noteinvalid2 = /** @type {((inputs: Recordcompletion_Noteinvalid2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Recordcompletion_Noteinvalid2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_recordcompletion_noteinvalid2(inputs)
	return en_recordcompletion_noteinvalid2(inputs)
});
export { recordcompletion_noteinvalid2 as "recordCompletion.noteInvalid" }
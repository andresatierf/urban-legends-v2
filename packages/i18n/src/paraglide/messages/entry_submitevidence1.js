/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Submitevidence1Inputs */

const en_entry_submitevidence1 = /** @type {(inputs: Entry_Submitevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Submit evidence`)
};

const pt_entry_submitevidence1 = /** @type {(inputs: Entry_Submitevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enviar provas`)
};

/**
* | output |
* | --- |
* | "Submit evidence" |
*
* @param {Entry_Submitevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_submitevidence1 = /** @type {((inputs?: Entry_Submitevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Submitevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_submitevidence1(inputs)
	return en_entry_submitevidence1(inputs)
});
export { entry_submitevidence1 as "entry.submitEvidence" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Addevidence1Inputs */

const en_entry_addevidence1 = /** @type {(inputs: Entry_Addevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add evidence`)
};

const pt_entry_addevidence1 = /** @type {(inputs: Entry_Addevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adicionar provas`)
};

/**
* | output |
* | --- |
* | "Add evidence" |
*
* @param {Entry_Addevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_addevidence1 = /** @type {((inputs?: Entry_Addevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Addevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_addevidence1(inputs)
	return en_entry_addevidence1(inputs)
});
export { entry_addevidence1 as "entry.addEvidence" }
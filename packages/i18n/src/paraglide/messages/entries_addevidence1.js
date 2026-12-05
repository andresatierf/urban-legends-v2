/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Addevidence1Inputs */

const en_entries_addevidence1 = /** @type {(inputs: Entries_Addevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add evidence`)
};

const pt_entries_addevidence1 = /** @type {(inputs: Entries_Addevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adicionar provas`)
};

/**
* | output |
* | --- |
* | "Add evidence" |
*
* @param {Entries_Addevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_addevidence1 = /** @type {((inputs?: Entries_Addevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Addevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_addevidence1(inputs)
	return en_entries_addevidence1(inputs)
});
export { entries_addevidence1 as "entries.addEvidence" }
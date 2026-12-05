/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Submitevidence1Inputs */

const en_entries_submitevidence1 = /** @type {(inputs: Entries_Submitevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Submit evidence`)
};

const pt_entries_submitevidence1 = /** @type {(inputs: Entries_Submitevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enviar provas`)
};

/**
* | output |
* | --- |
* | "Submit evidence" |
*
* @param {Entries_Submitevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_submitevidence1 = /** @type {((inputs?: Entries_Submitevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Submitevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_submitevidence1(inputs)
	return en_entries_submitevidence1(inputs)
});
export { entries_submitevidence1 as "entries.submitEvidence" }
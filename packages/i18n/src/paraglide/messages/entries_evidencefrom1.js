/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Entries_Evidencefrom1Inputs */

const en_entries_evidencefrom1 = /** @type {(inputs: Entries_Evidencefrom1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Evidence from ${i?.name}`)
};

const pt_entries_evidencefrom1 = /** @type {(inputs: Entries_Evidencefrom1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Provas de ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Evidence from {name}" |
*
* @param {Entries_Evidencefrom1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_evidencefrom1 = /** @type {((inputs: Entries_Evidencefrom1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Evidencefrom1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_evidencefrom1(inputs)
	return en_entries_evidencefrom1(inputs)
});
export { entries_evidencefrom1 as "entries.evidenceFrom" }
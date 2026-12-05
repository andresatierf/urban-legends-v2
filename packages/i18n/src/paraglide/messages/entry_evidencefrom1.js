/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Entry_Evidencefrom1Inputs */

const en_entry_evidencefrom1 = /** @type {(inputs: Entry_Evidencefrom1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Evidence from ${i?.name}`)
};

const pt_entry_evidencefrom1 = /** @type {(inputs: Entry_Evidencefrom1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Provas de ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Evidence from {name}" |
*
* @param {Entry_Evidencefrom1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_evidencefrom1 = /** @type {((inputs: Entry_Evidencefrom1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Evidencefrom1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_evidencefrom1(inputs)
	return en_entry_evidencefrom1(inputs)
});
export { entry_evidencefrom1 as "entry.evidenceFrom" }
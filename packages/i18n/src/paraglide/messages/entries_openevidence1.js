/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ index: NonNullable<unknown> }} Entries_Openevidence1Inputs */

const en_entries_openevidence1 = /** @type {(inputs: Entries_Openevidence1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Open evidence ${i?.index}`)
};

const pt_entries_openevidence1 = /** @type {(inputs: Entries_Openevidence1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Abrir prova ${i?.index}`)
};

/**
* | output |
* | --- |
* | "Open evidence {index}" |
*
* @param {Entries_Openevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_openevidence1 = /** @type {((inputs: Entries_Openevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Openevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_openevidence1(inputs)
	return en_entries_openevidence1(inputs)
});
export { entries_openevidence1 as "entries.openEvidence" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ index: NonNullable<unknown> }} Entry_Openevidence1Inputs */

const en_entry_openevidence1 = /** @type {(inputs: Entry_Openevidence1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Open evidence ${i?.index}`)
};

const pt_entry_openevidence1 = /** @type {(inputs: Entry_Openevidence1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Abrir prova ${i?.index}`)
};

/**
* | output |
* | --- |
* | "Open evidence {index}" |
*
* @param {Entry_Openevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_openevidence1 = /** @type {((inputs: Entry_Openevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Openevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_openevidence1(inputs)
	return en_entry_openevidence1(inputs)
});
export { entry_openevidence1 as "entry.openEvidence" }
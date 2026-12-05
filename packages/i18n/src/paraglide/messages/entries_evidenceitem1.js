/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ index: NonNullable<unknown>, name: NonNullable<unknown> }} Entries_Evidenceitem1Inputs */

const en_entries_evidenceitem1 = /** @type {(inputs: Entries_Evidenceitem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Evidence ${i?.index} from ${i?.name}`)
};

const pt_entries_evidenceitem1 = /** @type {(inputs: Entries_Evidenceitem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Prova ${i?.index} de ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Evidence {index} from {name}" |
*
* @param {Entries_Evidenceitem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_evidenceitem1 = /** @type {((inputs: Entries_Evidenceitem1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Evidenceitem1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_evidenceitem1(inputs)
	return en_entries_evidenceitem1(inputs)
});
export { entries_evidenceitem1 as "entries.evidenceItem" }
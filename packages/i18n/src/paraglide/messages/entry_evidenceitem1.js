/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ index: NonNullable<unknown>, name: NonNullable<unknown> }} Entry_Evidenceitem1Inputs */

const en_entry_evidenceitem1 = /** @type {(inputs: Entry_Evidenceitem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Evidence ${i?.index} from ${i?.name}`)
};

const pt_entry_evidenceitem1 = /** @type {(inputs: Entry_Evidenceitem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Prova ${i?.index} de ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Evidence {index} from {name}" |
*
* @param {Entry_Evidenceitem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_evidenceitem1 = /** @type {((inputs: Entry_Evidenceitem1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Evidenceitem1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_evidenceitem1(inputs)
	return en_entry_evidenceitem1(inputs)
});
export { entry_evidenceitem1 as "entry.evidenceItem" }
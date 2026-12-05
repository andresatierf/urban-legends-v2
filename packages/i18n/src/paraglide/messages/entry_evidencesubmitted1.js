/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Evidencesubmitted1Inputs */

const en_entry_evidencesubmitted1 = /** @type {(inputs: Entry_Evidencesubmitted1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Evidence submitted.`)
};

const pt_entry_evidencesubmitted1 = /** @type {(inputs: Entry_Evidencesubmitted1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Provas enviadas.`)
};

/**
* | output |
* | --- |
* | "Evidence submitted." |
*
* @param {Entry_Evidencesubmitted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_evidencesubmitted1 = /** @type {((inputs?: Entry_Evidencesubmitted1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Evidencesubmitted1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_evidencesubmitted1(inputs)
	return en_entry_evidencesubmitted1(inputs)
});
export { entry_evidencesubmitted1 as "entry.evidenceSubmitted" }
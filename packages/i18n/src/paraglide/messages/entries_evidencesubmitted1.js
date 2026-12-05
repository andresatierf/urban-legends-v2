/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Evidencesubmitted1Inputs */

const en_entries_evidencesubmitted1 = /** @type {(inputs: Entries_Evidencesubmitted1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Evidence submitted.`)
};

const pt_entries_evidencesubmitted1 = /** @type {(inputs: Entries_Evidencesubmitted1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Provas enviadas.`)
};

/**
* | output |
* | --- |
* | "Evidence submitted." |
*
* @param {Entries_Evidencesubmitted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_evidencesubmitted1 = /** @type {((inputs?: Entries_Evidencesubmitted1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Evidencesubmitted1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_evidencesubmitted1(inputs)
	return en_entries_evidencesubmitted1(inputs)
});
export { entries_evidencesubmitted1 as "entries.evidenceSubmitted" }
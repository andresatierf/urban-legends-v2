/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Evidencegone1Inputs */

const en_entries_evidencegone1 = /** @type {(inputs: Entries_Evidencegone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This image is no longer available.`)
};

const pt_entries_evidencegone1 = /** @type {(inputs: Entries_Evidencegone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta imagem já não está disponível.`)
};

/**
* | output |
* | --- |
* | "This image is no longer available." |
*
* @param {Entries_Evidencegone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_evidencegone1 = /** @type {((inputs?: Entries_Evidencegone1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Evidencegone1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_evidencegone1(inputs)
	return en_entries_evidencegone1(inputs)
});
export { entries_evidencegone1 as "entries.evidenceGone" }
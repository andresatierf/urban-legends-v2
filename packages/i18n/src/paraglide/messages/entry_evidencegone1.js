/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Evidencegone1Inputs */

const en_entry_evidencegone1 = /** @type {(inputs: Entry_Evidencegone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This image is no longer available.`)
};

const pt_entry_evidencegone1 = /** @type {(inputs: Entry_Evidencegone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta imagem já não está disponível.`)
};

/**
* | output |
* | --- |
* | "This image is no longer available." |
*
* @param {Entry_Evidencegone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_evidencegone1 = /** @type {((inputs?: Entry_Evidencegone1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Evidencegone1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_evidencegone1(inputs)
	return en_entry_evidencegone1(inputs)
});
export { entry_evidencegone1 as "entry.evidenceGone" }
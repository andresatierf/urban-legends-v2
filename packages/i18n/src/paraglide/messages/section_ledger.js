/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_LedgerInputs */

const en_section_ledger = /** @type {(inputs: Section_LedgerInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ledger`)
};

const pt_section_ledger = /** @type {(inputs: Section_LedgerInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo de pontos`)
};

/**
* | output |
* | --- |
* | "Ledger" |
*
* @param {Section_LedgerInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_ledger = /** @type {((inputs?: Section_LedgerInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_LedgerInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_ledger(inputs)
	return en_section_ledger(inputs)
});
export { section_ledger as "section.ledger" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Source_EntryInputs */

const en_ledger_source_entry = /** @type {(inputs: Ledger_Source_EntryInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry`)
};

const pt_ledger_source_entry = /** @type {(inputs: Ledger_Source_EntryInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entrada`)
};

/**
* | output |
* | --- |
* | "Entry" |
*
* @param {Ledger_Source_EntryInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_source_entry = /** @type {((inputs?: Ledger_Source_EntryInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Source_EntryInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_source_entry(inputs)
	return en_ledger_source_entry(inputs)
});
export { ledger_source_entry as "ledger.source.entry" }
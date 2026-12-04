/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Filtersource1Inputs */

const en_ledger_filtersource1 = /** @type {(inputs: Ledger_Filtersource1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Source`)
};

const pt_ledger_filtersource1 = /** @type {(inputs: Ledger_Filtersource1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Origem`)
};

/**
* | output |
* | --- |
* | "Source" |
*
* @param {Ledger_Filtersource1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_filtersource1 = /** @type {((inputs?: Ledger_Filtersource1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Filtersource1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_filtersource1(inputs)
	return en_ledger_filtersource1(inputs)
});
export { ledger_filtersource1 as "ledger.filterSource" }
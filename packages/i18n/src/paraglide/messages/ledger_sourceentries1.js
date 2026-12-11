/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Sourceentries1Inputs */

const en_ledger_sourceentries1 = /** @type {(inputs: Ledger_Sourceentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries`)
};

const pt_ledger_sourceentries1 = /** @type {(inputs: Ledger_Sourceentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos`)
};

/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Ledger_Sourceentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_sourceentries1 = /** @type {((inputs?: Ledger_Sourceentries1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Sourceentries1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_sourceentries1(inputs)
	return en_ledger_sourceentries1(inputs)
});
export { ledger_sourceentries1 as "ledger.sourceEntries" }
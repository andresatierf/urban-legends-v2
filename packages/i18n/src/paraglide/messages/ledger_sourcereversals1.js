/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Sourcereversals1Inputs */

const en_ledger_sourcereversals1 = /** @type {(inputs: Ledger_Sourcereversals1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reversals`)
};

const pt_ledger_sourcereversals1 = /** @type {(inputs: Ledger_Sourcereversals1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reversões`)
};

/**
* | output |
* | --- |
* | "Reversals" |
*
* @param {Ledger_Sourcereversals1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_sourcereversals1 = /** @type {((inputs?: Ledger_Sourcereversals1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Sourcereversals1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_sourcereversals1(inputs)
	return en_ledger_sourcereversals1(inputs)
});
export { ledger_sourcereversals1 as "ledger.sourceReversals" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_ReverseInputs */

const en_ledger_reverse = /** @type {(inputs: Ledger_ReverseInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reverse`)
};

const pt_ledger_reverse = /** @type {(inputs: Ledger_ReverseInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reverter`)
};

/**
* | output |
* | --- |
* | "Reverse" |
*
* @param {Ledger_ReverseInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_reverse = /** @type {((inputs?: Ledger_ReverseInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_ReverseInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_reverse(inputs)
	return en_ledger_reverse(inputs)
});
export { ledger_reverse as "ledger.reverse" }
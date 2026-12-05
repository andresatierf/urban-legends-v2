/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Reversetitle1Inputs */

const en_ledger_reversetitle1 = /** @type {(inputs: Ledger_Reversetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reverse this adjustment?`)
};

const pt_ledger_reversetitle1 = /** @type {(inputs: Ledger_Reversetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reverter este ajuste?`)
};

/**
* | output |
* | --- |
* | "Reverse this adjustment?" |
*
* @param {Ledger_Reversetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_reversetitle1 = /** @type {((inputs?: Ledger_Reversetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Reversetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_reversetitle1(inputs)
	return en_ledger_reversetitle1(inputs)
});
export { ledger_reversetitle1 as "ledger.reverseTitle" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ amount: NonNullable<unknown> }} Ledger_Daynet1Inputs */

const en_ledger_daynet1 = /** @type {(inputs: Ledger_Daynet1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Net ${i?.amount}`)
};

const pt_ledger_daynet1 = /** @type {(inputs: Ledger_Daynet1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Saldo ${i?.amount}`)
};

/**
* | output |
* | --- |
* | "Net {amount}" |
*
* @param {Ledger_Daynet1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_daynet1 = /** @type {((inputs: Ledger_Daynet1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Daynet1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_daynet1(inputs)
	return en_ledger_daynet1(inputs)
});
export { ledger_daynet1 as "ledger.dayNet" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Voidreversed1Inputs */

const en_ledger_voidreversed1 = /** @type {(inputs: Ledger_Voidreversed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`VOID, reversed: go to its Reversal`)
};

const pt_ledger_voidreversed1 = /** @type {(inputs: Ledger_Voidreversed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ANULADO, revertido: ir para a reversão`)
};

/**
* | output |
* | --- |
* | "VOID, reversed: go to its Reversal" |
*
* @param {Ledger_Voidreversed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_voidreversed1 = /** @type {((inputs?: Ledger_Voidreversed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Voidreversed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_voidreversed1(inputs)
	return en_ledger_voidreversed1(inputs)
});
export { ledger_voidreversed1 as "ledger.voidReversed" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Amounthint1Inputs */

const en_ledger_amounthint1 = /** @type {(inputs: Ledger_Amounthint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A whole number, negative for a penalty.`)
};

const pt_ledger_amounthint1 = /** @type {(inputs: Ledger_Amounthint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Um número inteiro, negativo para uma penalização.`)
};

/**
* | output |
* | --- |
* | "A whole number, negative for a penalty." |
*
* @param {Ledger_Amounthint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_amounthint1 = /** @type {((inputs?: Ledger_Amounthint1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Amounthint1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_amounthint1(inputs)
	return en_ledger_amounthint1(inputs)
});
export { ledger_amounthint1 as "ledger.amountHint" }
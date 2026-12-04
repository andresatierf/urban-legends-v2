/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_AmountInputs */

const en_ledger_amount = /** @type {(inputs: Ledger_AmountInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Points`)
};

const pt_ledger_amount = /** @type {(inputs: Ledger_AmountInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontos`)
};

/**
* | output |
* | --- |
* | "Points" |
*
* @param {Ledger_AmountInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_amount = /** @type {((inputs?: Ledger_AmountInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_AmountInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_amount(inputs)
	return en_ledger_amount(inputs)
});
export { ledger_amount as "ledger.amount" }
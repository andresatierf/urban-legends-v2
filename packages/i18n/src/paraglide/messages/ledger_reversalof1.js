/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ source: NonNullable<unknown> }} Ledger_Reversalof1Inputs */

const en_ledger_reversalof1 = /** @type {(inputs: Ledger_Reversalof1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reversal of ${i?.source}`)
};

const pt_ledger_reversalof1 = /** @type {(inputs: Ledger_Reversalof1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reversão de ${i?.source}`)
};

/**
* | output |
* | --- |
* | "Reversal of {source}" |
*
* @param {Ledger_Reversalof1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_reversalof1 = /** @type {((inputs: Ledger_Reversalof1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Reversalof1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_reversalof1(inputs)
	return en_ledger_reversalof1(inputs)
});
export { ledger_reversalof1 as "ledger.reversalOf" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ source: NonNullable<unknown>, amount: NonNullable<unknown>, subject: NonNullable<unknown> }} Ledger_Reverserow1Inputs */

const en_ledger_reverserow1 = /** @type {(inputs: Ledger_Reverserow1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reverse ${i?.source}, ${i?.amount} for ${i?.subject}`)
};

const pt_ledger_reverserow1 = /** @type {(inputs: Ledger_Reverserow1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reverter ${i?.source}, ${i?.amount} para ${i?.subject}`)
};

/**
* | output |
* | --- |
* | "Reverse {source}, {amount} for {subject}" |
*
* @param {Ledger_Reverserow1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_reverserow1 = /** @type {((inputs: Ledger_Reverserow1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Reverserow1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_reverserow1(inputs)
	return en_ledger_reverserow1(inputs)
});
export { ledger_reverserow1 as "ledger.reverseRow" }
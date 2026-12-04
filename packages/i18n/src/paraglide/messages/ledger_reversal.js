/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_ReversalInputs */

const en_ledger_reversal = /** @type {(inputs: Ledger_ReversalInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reversal`)
};

const pt_ledger_reversal = /** @type {(inputs: Ledger_ReversalInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reversão`)
};

/**
* | output |
* | --- |
* | "Reversal" |
*
* @param {Ledger_ReversalInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_reversal = /** @type {((inputs?: Ledger_ReversalInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_ReversalInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_reversal(inputs)
	return en_ledger_reversal(inputs)
});
export { ledger_reversal as "ledger.reversal" }
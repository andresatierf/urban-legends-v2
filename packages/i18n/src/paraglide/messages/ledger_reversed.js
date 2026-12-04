/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_ReversedInputs */

const en_ledger_reversed = /** @type {(inputs: Ledger_ReversedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reversed`)
};

const pt_ledger_reversed = /** @type {(inputs: Ledger_ReversedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Revertido`)
};

/**
* | output |
* | --- |
* | "Reversed" |
*
* @param {Ledger_ReversedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_reversed = /** @type {((inputs?: Ledger_ReversedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_ReversedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_reversed(inputs)
	return en_ledger_reversed(inputs)
});
export { ledger_reversed as "ledger.reversed" }
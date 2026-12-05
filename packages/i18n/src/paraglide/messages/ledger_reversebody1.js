/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Reversebody1Inputs */

const en_ledger_reversebody1 = /** @type {(inputs: Ledger_Reversebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A reversal cancels its points. Say why.`)
};

const pt_ledger_reversebody1 = /** @type {(inputs: Ledger_Reversebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uma reversão anula os seus pontos. Indica o motivo.`)
};

/**
* | output |
* | --- |
* | "A reversal cancels its points. Say why." |
*
* @param {Ledger_Reversebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_reversebody1 = /** @type {((inputs?: Ledger_Reversebody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Reversebody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_reversebody1(inputs)
	return en_ledger_reversebody1(inputs)
});
export { ledger_reversebody1 as "ledger.reverseBody" }
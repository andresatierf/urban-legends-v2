/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_EmptyInputs */

const en_ledger_empty = /** @type {(inputs: Ledger_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No points have moved yet.`)
};

const pt_ledger_empty = /** @type {(inputs: Ledger_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda não houve movimentos de pontos.`)
};

/**
* | output |
* | --- |
* | "No points have moved yet." |
*
* @param {Ledger_EmptyInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_empty = /** @type {((inputs?: Ledger_EmptyInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_EmptyInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_empty(inputs)
	return en_ledger_empty(inputs)
});
export { ledger_empty as "ledger.empty" }
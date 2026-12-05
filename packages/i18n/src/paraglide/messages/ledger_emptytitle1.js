/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Emptytitle1Inputs */

const en_ledger_emptytitle1 = /** @type {(inputs: Ledger_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No points yet`)
};

const pt_ledger_emptytitle1 = /** @type {(inputs: Ledger_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem pontos`)
};

/**
* | output |
* | --- |
* | "No points yet" |
*
* @param {Ledger_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_emptytitle1 = /** @type {((inputs?: Ledger_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_emptytitle1(inputs)
	return en_ledger_emptytitle1(inputs)
});
export { ledger_emptytitle1 as "ledger.emptyTitle" }
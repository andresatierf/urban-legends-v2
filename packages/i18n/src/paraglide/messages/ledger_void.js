/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_VoidInputs */

const en_ledger_void = /** @type {(inputs: Ledger_VoidInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`VOID`)
};

const pt_ledger_void = /** @type {(inputs: Ledger_VoidInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ANULADO`)
};

/**
* | output |
* | --- |
* | "VOID" |
*
* @param {Ledger_VoidInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_void = /** @type {((inputs?: Ledger_VoidInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_VoidInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_void(inputs)
	return en_ledger_void(inputs)
});
export { ledger_void as "ledger.void" }
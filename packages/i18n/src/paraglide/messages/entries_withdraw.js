/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_WithdrawInputs */

const en_entries_withdraw = /** @type {(inputs: Entries_WithdrawInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Withdraw`)
};

const pt_entries_withdraw = /** @type {(inputs: Entries_WithdrawInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Desistir`)
};

/**
* | output |
* | --- |
* | "Withdraw" |
*
* @param {Entries_WithdrawInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_withdraw = /** @type {((inputs?: Entries_WithdrawInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_WithdrawInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_withdraw(inputs)
	return en_entries_withdraw(inputs)
});
export { entries_withdraw as "entries.withdraw" }
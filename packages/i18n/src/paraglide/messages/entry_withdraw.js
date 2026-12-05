/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_WithdrawInputs */

const en_entry_withdraw = /** @type {(inputs: Entry_WithdrawInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Withdraw`)
};

const pt_entry_withdraw = /** @type {(inputs: Entry_WithdrawInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Desistir`)
};

/**
* | output |
* | --- |
* | "Withdraw" |
*
* @param {Entry_WithdrawInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_withdraw = /** @type {((inputs?: Entry_WithdrawInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_WithdrawInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_withdraw(inputs)
	return en_entry_withdraw(inputs)
});
export { entry_withdraw as "entry.withdraw" }
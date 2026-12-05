/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_UserInputs */

const en_ledger_user = /** @type {(inputs: Ledger_UserInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`User`)
};

const pt_ledger_user = /** @type {(inputs: Ledger_UserInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Utilizador`)
};

/**
* | output |
* | --- |
* | "User" |
*
* @param {Ledger_UserInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_user = /** @type {((inputs?: Ledger_UserInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_UserInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_user(inputs)
	return en_ledger_user(inputs)
});
export { ledger_user as "ledger.user" }
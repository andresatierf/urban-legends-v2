/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Signin1Inputs */

const en_ledger_signin1 = /** @type {(inputs: Ledger_Signin1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sign in`)
};

const pt_ledger_signin1 = /** @type {(inputs: Ledger_Signin1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Iniciar sessão`)
};

/**
* | output |
* | --- |
* | "Sign in" |
*
* @param {Ledger_Signin1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_signin1 = /** @type {((inputs?: Ledger_Signin1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Signin1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_signin1(inputs)
	return en_ledger_signin1(inputs)
});
export { ledger_signin1 as "ledger.signIn" }
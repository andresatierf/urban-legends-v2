/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Nomatchtitle2Inputs */

const en_ledger_nomatchtitle2 = /** @type {(inputs: Ledger_Nomatchtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nothing matches`)
};

const pt_ledger_nomatchtitle2 = /** @type {(inputs: Ledger_Nomatchtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nada corresponde`)
};

/**
* | output |
* | --- |
* | "Nothing matches" |
*
* @param {Ledger_Nomatchtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_nomatchtitle2 = /** @type {((inputs?: Ledger_Nomatchtitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Nomatchtitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_nomatchtitle2(inputs)
	return en_ledger_nomatchtitle2(inputs)
});
export { ledger_nomatchtitle2 as "ledger.noMatchTitle" }
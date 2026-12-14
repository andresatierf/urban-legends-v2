/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Postedyesterday1Inputs */

const en_ledger_postedyesterday1 = /** @type {(inputs: Ledger_Postedyesterday1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Posted yesterday`)
};

const pt_ledger_postedyesterday1 = /** @type {(inputs: Ledger_Postedyesterday1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Lançado ontem`)
};

/**
* | output |
* | --- |
* | "Posted yesterday" |
*
* @param {Ledger_Postedyesterday1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_postedyesterday1 = /** @type {((inputs?: Ledger_Postedyesterday1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Postedyesterday1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_postedyesterday1(inputs)
	return en_ledger_postedyesterday1(inputs)
});
export { ledger_postedyesterday1 as "ledger.postedYesterday" }
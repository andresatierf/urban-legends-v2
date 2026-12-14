/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Postedtoday1Inputs */

const en_ledger_postedtoday1 = /** @type {(inputs: Ledger_Postedtoday1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Posted today`)
};

const pt_ledger_postedtoday1 = /** @type {(inputs: Ledger_Postedtoday1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Lançado hoje`)
};

/**
* | output |
* | --- |
* | "Posted today" |
*
* @param {Ledger_Postedtoday1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_postedtoday1 = /** @type {((inputs?: Ledger_Postedtoday1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Postedtoday1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_postedtoday1(inputs)
	return en_ledger_postedtoday1(inputs)
});
export { ledger_postedtoday1 as "ledger.postedToday" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_YesterdayInputs */

const en_ledger_yesterday = /** @type {(inputs: Ledger_YesterdayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Yesterday`)
};

const pt_ledger_yesterday = /** @type {(inputs: Ledger_YesterdayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ontem`)
};

/**
* | output |
* | --- |
* | "Yesterday" |
*
* @param {Ledger_YesterdayInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_yesterday = /** @type {((inputs?: Ledger_YesterdayInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_YesterdayInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_yesterday(inputs)
	return en_ledger_yesterday(inputs)
});
export { ledger_yesterday as "ledger.yesterday" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_PostInputs */

const en_ledger_post = /** @type {(inputs: Ledger_PostInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Post adjustment`)
};

const pt_ledger_post = /** @type {(inputs: Ledger_PostInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Lançar ajuste`)
};

/**
* | output |
* | --- |
* | "Post adjustment" |
*
* @param {Ledger_PostInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_post = /** @type {((inputs?: Ledger_PostInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_PostInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_post(inputs)
	return en_ledger_post(inputs)
});
export { ledger_post as "ledger.post" }
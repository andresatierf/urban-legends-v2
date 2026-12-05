/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Allsources1Inputs */

const en_ledger_allsources1 = /** @type {(inputs: Ledger_Allsources1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`All sources`)
};

const pt_ledger_allsources1 = /** @type {(inputs: Ledger_Allsources1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todas as origens`)
};

/**
* | output |
* | --- |
* | "All sources" |
*
* @param {Ledger_Allsources1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_allsources1 = /** @type {((inputs?: Ledger_Allsources1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Allsources1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_allsources1(inputs)
	return en_ledger_allsources1(inputs)
});
export { ledger_allsources1 as "ledger.allSources" }
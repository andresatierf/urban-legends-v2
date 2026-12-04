/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Showmore1Inputs */

const en_ledger_showmore1 = /** @type {(inputs: Ledger_Showmore1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show more`)
};

const pt_ledger_showmore1 = /** @type {(inputs: Ledger_Showmore1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mostrar mais`)
};

/**
* | output |
* | --- |
* | "Show more" |
*
* @param {Ledger_Showmore1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_showmore1 = /** @type {((inputs?: Ledger_Showmore1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Showmore1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_showmore1(inputs)
	return en_ledger_showmore1(inputs)
});
export { ledger_showmore1 as "ledger.showMore" }
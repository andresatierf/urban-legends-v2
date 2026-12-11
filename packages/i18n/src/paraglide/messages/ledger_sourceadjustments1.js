/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Sourceadjustments1Inputs */

const en_ledger_sourceadjustments1 = /** @type {(inputs: Ledger_Sourceadjustments1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adjustments`)
};

const pt_ledger_sourceadjustments1 = /** @type {(inputs: Ledger_Sourceadjustments1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ajustes`)
};

/**
* | output |
* | --- |
* | "Adjustments" |
*
* @param {Ledger_Sourceadjustments1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_sourceadjustments1 = /** @type {((inputs?: Ledger_Sourceadjustments1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Sourceadjustments1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_sourceadjustments1(inputs)
	return en_ledger_sourceadjustments1(inputs)
});
export { ledger_sourceadjustments1 as "ledger.sourceAdjustments" }
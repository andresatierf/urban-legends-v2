/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Source_AdjustmentInputs */

const en_ledger_source_adjustment = /** @type {(inputs: Ledger_Source_AdjustmentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adjustment`)
};

const pt_ledger_source_adjustment = /** @type {(inputs: Ledger_Source_AdjustmentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ajuste`)
};

/**
* | output |
* | --- |
* | "Adjustment" |
*
* @param {Ledger_Source_AdjustmentInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_source_adjustment = /** @type {((inputs?: Ledger_Source_AdjustmentInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Source_AdjustmentInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_source_adjustment(inputs)
	return en_ledger_source_adjustment(inputs)
});
export { ledger_source_adjustment as "ledger.source.adjustment" }
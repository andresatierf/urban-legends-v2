/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_NoneInputs */

const en_ledger_none = /** @type {(inputs: Ledger_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No points yet. Points awarded or taken away appear here.`)
};

const pt_ledger_none = /** @type {(inputs: Ledger_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem pontos. Os pontos atribuídos ou retirados aparecem aqui.`)
};

/**
* | output |
* | --- |
* | "No points yet. Points awarded or taken away appear here." |
*
* @param {Ledger_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_none = /** @type {((inputs?: Ledger_NoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_NoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_none(inputs)
	return en_ledger_none(inputs)
});
export { ledger_none as "ledger.none" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_TitleInputs */

const en_ledger_title = /** @type {(inputs: Ledger_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Points history`)
};

const pt_ledger_title = /** @type {(inputs: Ledger_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Histórico de pontos`)
};

/**
* | output |
* | --- |
* | "Points history" |
*
* @param {Ledger_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_title = /** @type {((inputs?: Ledger_TitleInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_TitleInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_title(inputs)
	return en_ledger_title(inputs)
});
export { ledger_title as "ledger.title" }
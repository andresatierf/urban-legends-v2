/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Emptybody1Inputs */

const en_ledger_emptybody1 = /** @type {(inputs: Ledger_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Points awarded or taken away appear here.`)
};

const pt_ledger_emptybody1 = /** @type {(inputs: Ledger_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os pontos atribuídos ou retirados aparecem aqui.`)
};

/**
* | output |
* | --- |
* | "Points awarded or taken away appear here." |
*
* @param {Ledger_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_emptybody1 = /** @type {((inputs?: Ledger_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_emptybody1(inputs)
	return en_ledger_emptybody1(inputs)
});
export { ledger_emptybody1 as "ledger.emptyBody" }
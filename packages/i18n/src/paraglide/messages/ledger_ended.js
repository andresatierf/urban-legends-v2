/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_EndedInputs */

const en_ledger_ended = /** @type {(inputs: Ledger_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This competition has ended, so its ledger can no longer change.`)
};

const pt_ledger_ended = /** @type {(inputs: Ledger_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta competição terminou, por isso o seu registo de pontos já não pode mudar.`)
};

/**
* | output |
* | --- |
* | "This competition has ended, so its ledger can no longer change." |
*
* @param {Ledger_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_ended = /** @type {((inputs?: Ledger_EndedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_EndedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_ended(inputs)
	return en_ledger_ended(inputs)
});
export { ledger_ended as "ledger.ended" }
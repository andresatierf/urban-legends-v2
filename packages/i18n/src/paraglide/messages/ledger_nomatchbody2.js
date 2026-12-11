/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Nomatchbody2Inputs */

const en_ledger_nomatchbody2 = /** @type {(inputs: Ledger_Nomatchbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No Ledger rows match these filters.`)
};

const pt_ledger_nomatchbody2 = /** @type {(inputs: Ledger_Nomatchbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhuma linha do registo de pontos corresponde a estes filtros.`)
};

/**
* | output |
* | --- |
* | "No Ledger rows match these filters." |
*
* @param {Ledger_Nomatchbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_nomatchbody2 = /** @type {((inputs?: Ledger_Nomatchbody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Nomatchbody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_nomatchbody2(inputs)
	return en_ledger_nomatchbody2(inputs)
});
export { ledger_nomatchbody2 as "ledger.noMatchBody" }
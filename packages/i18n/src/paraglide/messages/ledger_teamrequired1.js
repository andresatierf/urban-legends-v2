/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Teamrequired1Inputs */

const en_ledger_teamrequired1 = /** @type {(inputs: Ledger_Teamrequired1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Choose the Team the adjustment is for.`)
};

const pt_ledger_teamrequired1 = /** @type {(inputs: Ledger_Teamrequired1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escolhe a equipa a que o ajuste se aplica.`)
};

/**
* | output |
* | --- |
* | "Choose the Team the adjustment is for." |
*
* @param {Ledger_Teamrequired1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_teamrequired1 = /** @type {((inputs?: Ledger_Teamrequired1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Teamrequired1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_teamrequired1(inputs)
	return en_ledger_teamrequired1(inputs)
});
export { ledger_teamrequired1 as "ledger.teamRequired" }
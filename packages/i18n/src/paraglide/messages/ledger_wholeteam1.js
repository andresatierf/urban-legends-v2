/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Wholeteam1Inputs */

const en_ledger_wholeteam1 = /** @type {(inputs: Ledger_Wholeteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Whole team`)
};

const pt_ledger_wholeteam1 = /** @type {(inputs: Ledger_Wholeteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Toda a equipa`)
};

/**
* | output |
* | --- |
* | "Whole team" |
*
* @param {Ledger_Wholeteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_wholeteam1 = /** @type {((inputs?: Ledger_Wholeteam1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Wholeteam1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_wholeteam1(inputs)
	return en_ledger_wholeteam1(inputs)
});
export { ledger_wholeteam1 as "ledger.wholeTeam" }
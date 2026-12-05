/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Filterteam1Inputs */

const en_ledger_filterteam1 = /** @type {(inputs: Ledger_Filterteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team`)
};

const pt_ledger_filterteam1 = /** @type {(inputs: Ledger_Filterteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipa`)
};

/**
* | output |
* | --- |
* | "Team" |
*
* @param {Ledger_Filterteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_filterteam1 = /** @type {((inputs?: Ledger_Filterteam1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Filterteam1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_filterteam1(inputs)
	return en_ledger_filterteam1(inputs)
});
export { ledger_filterteam1 as "ledger.filterTeam" }
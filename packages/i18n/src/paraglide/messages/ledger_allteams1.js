/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Allteams1Inputs */

const en_ledger_allteams1 = /** @type {(inputs: Ledger_Allteams1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`All teams`)
};

const pt_ledger_allteams1 = /** @type {(inputs: Ledger_Allteams1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todas as equipas`)
};

/**
* | output |
* | --- |
* | "All teams" |
*
* @param {Ledger_Allteams1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_allteams1 = /** @type {((inputs?: Ledger_Allteams1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Allteams1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_allteams1(inputs)
	return en_ledger_allteams1(inputs)
});
export { ledger_allteams1 as "ledger.allTeams" }
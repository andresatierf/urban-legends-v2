/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_TeamInputs */

const en_ledger_team = /** @type {(inputs: Ledger_TeamInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team`)
};

const pt_ledger_team = /** @type {(inputs: Ledger_TeamInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipa`)
};

/**
* | output |
* | --- |
* | "Team" |
*
* @param {Ledger_TeamInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_team = /** @type {((inputs?: Ledger_TeamInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_TeamInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_team(inputs)
	return en_ledger_team(inputs)
});
export { ledger_team as "ledger.team" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Sourcemissions1Inputs */

const en_ledger_sourcemissions1 = /** @type {(inputs: Ledger_Sourcemissions1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missions`)
};

const pt_ledger_sourcemissions1 = /** @type {(inputs: Ledger_Sourcemissions1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missões`)
};

/**
* | output |
* | --- |
* | "Missions" |
*
* @param {Ledger_Sourcemissions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_sourcemissions1 = /** @type {((inputs?: Ledger_Sourcemissions1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Sourcemissions1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_sourcemissions1(inputs)
	return en_ledger_sourcemissions1(inputs)
});
export { ledger_sourcemissions1 as "ledger.sourceMissions" }
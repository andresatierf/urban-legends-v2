/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Source_Missionclaim1Inputs */

const en_ledger_source_missionclaim1 = /** @type {(inputs: Ledger_Source_Missionclaim1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission`)
};

const pt_ledger_source_missionclaim1 = /** @type {(inputs: Ledger_Source_Missionclaim1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão`)
};

/**
* | output |
* | --- |
* | "Mission" |
*
* @param {Ledger_Source_Missionclaim1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_source_missionclaim1 = /** @type {((inputs?: Ledger_Source_Missionclaim1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Source_Missionclaim1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_source_missionclaim1(inputs)
	return en_ledger_source_missionclaim1(inputs)
});
export { ledger_source_missionclaim1 as "ledger.source.missionClaim" }
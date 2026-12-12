/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Entriesreason2Inputs */

const en_missionclaim_entriesreason2 = /** @type {(inputs: Missionclaim_Entriesreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your Team's entries that count towards this Mission.`)
};

const pt_missionclaim_entriesreason2 = /** @type {(inputs: Missionclaim_Entriesreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos da tua equipa que contam para esta missão.`)
};

/**
* | output |
* | --- |
* | "Your Team's entries that count towards this Mission." |
*
* @param {Missionclaim_Entriesreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_entriesreason2 = /** @type {((inputs?: Missionclaim_Entriesreason2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Entriesreason2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_entriesreason2(inputs)
	return en_missionclaim_entriesreason2(inputs)
});
export { missionclaim_entriesreason2 as "missionClaim.entriesReason" }
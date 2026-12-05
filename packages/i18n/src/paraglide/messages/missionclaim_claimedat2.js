/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Missionclaim_Claimedat2Inputs */

const en_missionclaim_claimedat2 = /** @type {(inputs: Missionclaim_Claimedat2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Claimed ${i?.date}`)
};

const pt_missionclaim_claimedat2 = /** @type {(inputs: Missionclaim_Claimedat2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reclamado ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Claimed {date}" |
*
* @param {Missionclaim_Claimedat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_claimedat2 = /** @type {((inputs: Missionclaim_Claimedat2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Claimedat2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_claimedat2(inputs)
	return en_missionclaim_claimedat2(inputs)
});
export { missionclaim_claimedat2 as "missionClaim.claimedAt" }
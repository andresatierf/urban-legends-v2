/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ title: NonNullable<unknown> }} Missionclaim_Claimtitle2Inputs */

const en_missionclaim_claimtitle2 = /** @type {(inputs: Missionclaim_Claimtitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Claim ${i?.title}`)
};

const pt_missionclaim_claimtitle2 = /** @type {(inputs: Missionclaim_Claimtitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pedir ${i?.title}`)
};

/**
* | output |
* | --- |
* | "Claim {title}" |
*
* @param {Missionclaim_Claimtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_claimtitle2 = /** @type {((inputs: Missionclaim_Claimtitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Claimtitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_claimtitle2(inputs)
	return en_missionclaim_claimtitle2(inputs)
});
export { missionclaim_claimtitle2 as "missionClaim.claimTitle" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Whatreason2Inputs */

const en_missionclaim_whatreason2 = /** @type {(inputs: Missionclaim_Whatreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Anything the Reviewer should know about the claim.`)
};

const pt_missionclaim_whatreason2 = /** @type {(inputs: Missionclaim_Whatreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O que o revisor deve saber sobre a reivindicação.`)
};

/**
* | output |
* | --- |
* | "Anything the Reviewer should know about the claim." |
*
* @param {Missionclaim_Whatreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_whatreason2 = /** @type {((inputs?: Missionclaim_Whatreason2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Whatreason2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_whatreason2(inputs)
	return en_missionclaim_whatreason2(inputs)
});
export { missionclaim_whatreason2 as "missionClaim.whatReason" }
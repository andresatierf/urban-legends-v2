/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Keepevidence2Inputs */

const en_missionclaim_keepevidence2 = /** @type {(inputs: Missionclaim_Keepevidence2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Keep current evidence`)
};

const pt_missionclaim_keepevidence2 = /** @type {(inputs: Missionclaim_Keepevidence2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Manter provas atuais`)
};

/**
* | output |
* | --- |
* | "Keep current evidence" |
*
* @param {Missionclaim_Keepevidence2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_keepevidence2 = /** @type {((inputs?: Missionclaim_Keepevidence2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Keepevidence2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_keepevidence2(inputs)
	return en_missionclaim_keepevidence2(inputs)
});
export { missionclaim_keepevidence2 as "missionClaim.keepEvidence" }
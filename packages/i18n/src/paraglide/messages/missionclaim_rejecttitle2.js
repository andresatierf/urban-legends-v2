/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Rejecttitle2Inputs */

const en_missionclaim_rejecttitle2 = /** @type {(inputs: Missionclaim_Rejecttitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reject this claim`)
};

const pt_missionclaim_rejecttitle2 = /** @type {(inputs: Missionclaim_Rejecttitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitar este pedido`)
};

/**
* | output |
* | --- |
* | "Reject this claim" |
*
* @param {Missionclaim_Rejecttitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_rejecttitle2 = /** @type {((inputs?: Missionclaim_Rejecttitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Rejecttitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_rejecttitle2(inputs)
	return en_missionclaim_rejecttitle2(inputs)
});
export { missionclaim_rejecttitle2 as "missionClaim.rejectTitle" }
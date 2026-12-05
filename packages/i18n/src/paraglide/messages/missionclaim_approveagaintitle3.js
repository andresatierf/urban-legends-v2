/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Approveagaintitle3Inputs */

const en_missionclaim_approveagaintitle3 = /** @type {(inputs: Missionclaim_Approveagaintitle3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approve this claim again?`)
};

const pt_missionclaim_approveagaintitle3 = /** @type {(inputs: Missionclaim_Approveagaintitle3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovar este pedido de novo?`)
};

/**
* | output |
* | --- |
* | "Approve this claim again?" |
*
* @param {Missionclaim_Approveagaintitle3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_approveagaintitle3 = /** @type {((inputs?: Missionclaim_Approveagaintitle3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Approveagaintitle3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_approveagaintitle3(inputs)
	return en_missionclaim_approveagaintitle3(inputs)
});
export { missionclaim_approveagaintitle3 as "missionClaim.approveAgainTitle" }
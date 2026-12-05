/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Status_Pending1Inputs */

const en_missionclaim_status_pending1 = /** @type {(inputs: Missionclaim_Status_Pending1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending review`)
};

const pt_missionclaim_status_pending1 = /** @type {(inputs: Missionclaim_Status_Pending1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A aguardar revisão`)
};

/**
* | output |
* | --- |
* | "Pending review" |
*
* @param {Missionclaim_Status_Pending1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_status_pending1 = /** @type {((inputs?: Missionclaim_Status_Pending1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Status_Pending1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_status_pending1(inputs)
	return en_missionclaim_status_pending1(inputs)
});
export { missionclaim_status_pending1 as "missionClaim.status.pending" }
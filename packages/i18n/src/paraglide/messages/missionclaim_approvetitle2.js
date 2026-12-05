/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Approvetitle2Inputs */

const en_missionclaim_approvetitle2 = /** @type {(inputs: Missionclaim_Approvetitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approve this claim?`)
};

const pt_missionclaim_approvetitle2 = /** @type {(inputs: Missionclaim_Approvetitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovar este pedido?`)
};

/**
* | output |
* | --- |
* | "Approve this claim?" |
*
* @param {Missionclaim_Approvetitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_approvetitle2 = /** @type {((inputs?: Missionclaim_Approvetitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Approvetitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_approvetitle2(inputs)
	return en_missionclaim_approvetitle2(inputs)
});
export { missionclaim_approvetitle2 as "missionClaim.approveTitle" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Reviewqueue2Inputs */

const en_missionclaim_reviewqueue2 = /** @type {(inputs: Missionclaim_Reviewqueue2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claims to review`)
};

const pt_missionclaim_reviewqueue2 = /** @type {(inputs: Missionclaim_Reviewqueue2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedidos por rever`)
};

/**
* | output |
* | --- |
* | "Claims to review" |
*
* @param {Missionclaim_Reviewqueue2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_reviewqueue2 = /** @type {((inputs?: Missionclaim_Reviewqueue2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Reviewqueue2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_reviewqueue2(inputs)
	return en_missionclaim_reviewqueue2(inputs)
});
export { missionclaim_reviewqueue2 as "missionClaim.reviewQueue" }
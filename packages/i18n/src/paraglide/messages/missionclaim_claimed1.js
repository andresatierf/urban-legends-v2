/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Claimed1Inputs */

const en_missionclaim_claimed1 = /** @type {(inputs: Missionclaim_Claimed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claimed`)
};

const pt_missionclaim_claimed1 = /** @type {(inputs: Missionclaim_Claimed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido`)
};

/**
* | output |
* | --- |
* | "Claimed" |
*
* @param {Missionclaim_Claimed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_claimed1 = /** @type {((inputs?: Missionclaim_Claimed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Claimed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_claimed1(inputs)
	return en_missionclaim_claimed1(inputs)
});
export { missionclaim_claimed1 as "missionClaim.claimed" }
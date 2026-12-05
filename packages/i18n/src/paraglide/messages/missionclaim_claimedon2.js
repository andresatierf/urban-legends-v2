/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Missionclaim_Claimedon2Inputs */

const en_missionclaim_claimedon2 = /** @type {(inputs: Missionclaim_Claimedon2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Claimed on ${i?.date}`)
};

const pt_missionclaim_claimedon2 = /** @type {(inputs: Missionclaim_Claimedon2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pedido a ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Claimed on {date}" |
*
* @param {Missionclaim_Claimedon2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_claimedon2 = /** @type {((inputs: Missionclaim_Claimedon2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Claimedon2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_claimedon2(inputs)
	return en_missionclaim_claimedon2(inputs)
});
export { missionclaim_claimedon2 as "missionClaim.claimedOn" }
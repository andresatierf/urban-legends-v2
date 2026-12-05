/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Approved1Inputs */

const en_missionclaim_approved1 = /** @type {(inputs: Missionclaim_Approved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim approved.`)
};

const pt_missionclaim_approved1 = /** @type {(inputs: Missionclaim_Approved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido aprovado.`)
};

/**
* | output |
* | --- |
* | "Claim approved." |
*
* @param {Missionclaim_Approved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_approved1 = /** @type {((inputs?: Missionclaim_Approved1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Approved1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_approved1(inputs)
	return en_missionclaim_approved1(inputs)
});
export { missionclaim_approved1 as "missionClaim.approved" }
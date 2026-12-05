/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Saved1Inputs */

const en_missionclaim_saved1 = /** @type {(inputs: Missionclaim_Saved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim updated.`)
};

const pt_missionclaim_saved1 = /** @type {(inputs: Missionclaim_Saved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido atualizado.`)
};

/**
* | output |
* | --- |
* | "Claim updated." |
*
* @param {Missionclaim_Saved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_saved1 = /** @type {((inputs?: Missionclaim_Saved1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Saved1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_saved1(inputs)
	return en_missionclaim_saved1(inputs)
});
export { missionclaim_saved1 as "missionClaim.saved" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Withdrawn1Inputs */

const en_missionclaim_withdrawn1 = /** @type {(inputs: Missionclaim_Withdrawn1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim withdrawn.`)
};

const pt_missionclaim_withdrawn1 = /** @type {(inputs: Missionclaim_Withdrawn1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido retirado.`)
};

/**
* | output |
* | --- |
* | "Claim withdrawn." |
*
* @param {Missionclaim_Withdrawn1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_withdrawn1 = /** @type {((inputs?: Missionclaim_Withdrawn1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Withdrawn1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_withdrawn1(inputs)
	return en_missionclaim_withdrawn1(inputs)
});
export { missionclaim_withdrawn1 as "missionClaim.withdrawn" }
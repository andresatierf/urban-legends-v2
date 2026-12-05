/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Cannotclaim2Inputs */

const en_missionclaim_cannotclaim2 = /** @type {(inputs: Missionclaim_Cannotclaim2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You can't claim this mission`)
};

const pt_missionclaim_cannotclaim2 = /** @type {(inputs: Missionclaim_Cannotclaim2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não podes pedir esta missão`)
};

/**
* | output |
* | --- |
* | "You can't claim this mission" |
*
* @param {Missionclaim_Cannotclaim2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_cannotclaim2 = /** @type {((inputs?: Missionclaim_Cannotclaim2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Cannotclaim2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_cannotclaim2(inputs)
	return en_missionclaim_cannotclaim2(inputs)
});
export { missionclaim_cannotclaim2 as "missionClaim.cannotClaim" }
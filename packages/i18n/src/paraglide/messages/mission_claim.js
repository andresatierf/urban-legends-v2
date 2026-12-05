/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_ClaimInputs */

const en_mission_claim = /** @type {(inputs: Mission_ClaimInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim mission`)
};

const pt_mission_claim = /** @type {(inputs: Mission_ClaimInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedir missão`)
};

/**
* | output |
* | --- |
* | "Claim mission" |
*
* @param {Mission_ClaimInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_claim = /** @type {((inputs?: Mission_ClaimInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_ClaimInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_claim(inputs)
	return en_mission_claim(inputs)
});
export { mission_claim as "mission.claim" }
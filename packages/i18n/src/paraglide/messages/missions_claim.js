/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_ClaimInputs */

const en_missions_claim = /** @type {(inputs: Missions_ClaimInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claim`)
};

const pt_missions_claim = /** @type {(inputs: Missions_ClaimInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reclamar`)
};

/**
* | output |
* | --- |
* | "Claim" |
*
* @param {Missions_ClaimInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_claim = /** @type {((inputs?: Missions_ClaimInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_ClaimInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_claim(inputs)
	return en_missions_claim(inputs)
});
export { missions_claim as "missions.claim" }
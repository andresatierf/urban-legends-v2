/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Heading1Inputs */

const en_missionclaim_heading1 = /** @type {(inputs: Missionclaim_Heading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission claim`)
};

const pt_missionclaim_heading1 = /** @type {(inputs: Missionclaim_Heading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido de missão`)
};

/**
* | output |
* | --- |
* | "Mission claim" |
*
* @param {Missionclaim_Heading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_heading1 = /** @type {((inputs?: Missionclaim_Heading1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Heading1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_heading1(inputs)
	return en_missionclaim_heading1(inputs)
});
export { missionclaim_heading1 as "missionClaim.heading" }
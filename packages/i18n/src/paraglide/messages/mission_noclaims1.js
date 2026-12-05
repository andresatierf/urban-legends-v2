/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Noclaims1Inputs */

const en_mission_noclaims1 = /** @type {(inputs: Mission_Noclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team hasn't claimed this mission yet.`)
};

const pt_mission_noclaims1 = /** @type {(inputs: Mission_Noclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa ainda não pediu esta missão.`)
};

/**
* | output |
* | --- |
* | "Your team hasn't claimed this mission yet." |
*
* @param {Mission_Noclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_noclaims1 = /** @type {((inputs?: Mission_Noclaims1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Noclaims1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_noclaims1(inputs)
	return en_mission_noclaims1(inputs)
});
export { mission_noclaims1 as "mission.noClaims" }
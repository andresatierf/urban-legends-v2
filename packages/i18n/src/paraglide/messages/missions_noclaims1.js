/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Noclaims1Inputs */

const en_missions_noclaims1 = /** @type {(inputs: Missions_Noclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team hasn't claimed this mission yet.`)
};

const pt_missions_noclaims1 = /** @type {(inputs: Missions_Noclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa ainda não reclamou esta missão.`)
};

/**
* | output |
* | --- |
* | "Your team hasn't claimed this mission yet." |
*
* @param {Missions_Noclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_noclaims1 = /** @type {((inputs?: Missions_Noclaims1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Noclaims1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_noclaims1(inputs)
	return en_missions_noclaims1(inputs)
});
export { missions_noclaims1 as "missions.noClaims" }
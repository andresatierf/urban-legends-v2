/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ end: NonNullable<unknown> }} Mission_Windowuntil1Inputs */

const en_mission_windowuntil1 = /** @type {(inputs: Mission_Windowuntil1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`until ${i?.end}`)
};

const pt_mission_windowuntil1 = /** @type {(inputs: Mission_Windowuntil1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`até ${i?.end}`)
};

/**
* | output |
* | --- |
* | "until {end}" |
*
* @param {Mission_Windowuntil1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_windowuntil1 = /** @type {((inputs: Mission_Windowuntil1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Windowuntil1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_windowuntil1(inputs)
	return en_mission_windowuntil1(inputs)
});
export { mission_windowuntil1 as "mission.windowUntil" }
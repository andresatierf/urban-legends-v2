/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Emptytitle1Inputs */

const en_mission_emptytitle1 = /** @type {(inputs: Mission_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No missions yet`)
};

const pt_mission_emptytitle1 = /** @type {(inputs: Mission_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda não há missões`)
};

/**
* | output |
* | --- |
* | "No missions yet" |
*
* @param {Mission_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_emptytitle1 = /** @type {((inputs?: Mission_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_emptytitle1(inputs)
	return en_mission_emptytitle1(inputs)
});
export { mission_emptytitle1 as "mission.emptyTitle" }
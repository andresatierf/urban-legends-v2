/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Pointslabel1Inputs */

const en_mission_manage_pointslabel1 = /** @type {(inputs: Mission_Manage_Pointslabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Points`)
};

const pt_mission_manage_pointslabel1 = /** @type {(inputs: Mission_Manage_Pointslabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontos`)
};

/**
* | output |
* | --- |
* | "Points" |
*
* @param {Mission_Manage_Pointslabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_pointslabel1 = /** @type {((inputs?: Mission_Manage_Pointslabel1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Pointslabel1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_pointslabel1(inputs)
	return en_mission_manage_pointslabel1(inputs)
});
export { mission_manage_pointslabel1 as "mission.manage.pointsLabel" }
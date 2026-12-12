/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Section_PointsInputs */

const en_mission_manage_section_points = /** @type {(inputs: Mission_Manage_Section_PointsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reward`)
};

const pt_mission_manage_section_points = /** @type {(inputs: Mission_Manage_Section_PointsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recompensa`)
};

/**
* | output |
* | --- |
* | "Reward" |
*
* @param {Mission_Manage_Section_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_section_points = /** @type {((inputs?: Mission_Manage_Section_PointsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Section_PointsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_section_points(inputs)
	return en_mission_manage_section_points(inputs)
});
export { mission_manage_section_points as "mission.manage.section.points" }
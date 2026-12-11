/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Section_WhenInputs */

const en_mission_manage_section_when = /** @type {(inputs: Mission_Manage_Section_WhenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`When`)
};

const pt_mission_manage_section_when = /** @type {(inputs: Mission_Manage_Section_WhenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quando`)
};

/**
* | output |
* | --- |
* | "When" |
*
* @param {Mission_Manage_Section_WhenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_section_when = /** @type {((inputs?: Mission_Manage_Section_WhenInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Section_WhenInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_section_when(inputs)
	return en_mission_manage_section_when(inputs)
});
export { mission_manage_section_when as "mission.manage.section.when" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Section_Pointsreason1Inputs */

const en_mission_manage_section_pointsreason1 = /** @type {(inputs: Mission_Manage_Section_Pointsreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`What a completion pays, and how often a Team can complete it.`)
};

const pt_mission_manage_section_pointsreason1 = /** @type {(inputs: Mission_Manage_Section_Pointsreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quanto vale cada conclusão e quantas vezes uma Equipa a pode completar.`)
};

/**
* | output |
* | --- |
* | "What a completion pays, and how often a Team can complete it." |
*
* @param {Mission_Manage_Section_Pointsreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_section_pointsreason1 = /** @type {((inputs?: Mission_Manage_Section_Pointsreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Section_Pointsreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_section_pointsreason1(inputs)
	return en_mission_manage_section_pointsreason1(inputs)
});
export { mission_manage_section_pointsreason1 as "mission.manage.section.pointsReason" }
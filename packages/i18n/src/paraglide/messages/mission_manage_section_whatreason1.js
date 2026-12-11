/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Section_Whatreason1Inputs */

const en_mission_manage_section_whatreason1 = /** @type {(inputs: Mission_Manage_Section_Whatreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`What a Team must do to complete it.`)
};

const pt_mission_manage_section_whatreason1 = /** @type {(inputs: Mission_Manage_Section_Whatreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O que uma Equipa tem de fazer para a completar.`)
};

/**
* | output |
* | --- |
* | "What a Team must do to complete it." |
*
* @param {Mission_Manage_Section_Whatreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_section_whatreason1 = /** @type {((inputs?: Mission_Manage_Section_Whatreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Section_Whatreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_section_whatreason1(inputs)
	return en_mission_manage_section_whatreason1(inputs)
});
export { mission_manage_section_whatreason1 as "mission.manage.section.whatReason" }
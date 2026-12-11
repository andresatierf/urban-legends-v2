/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Section_Whenreason1Inputs */

const en_mission_manage_section_whenreason1 = /** @type {(inputs: Mission_Manage_Section_Whenreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams can claim it only inside this window.`)
};

const pt_mission_manage_section_whenreason1 = /** @type {(inputs: Mission_Manage_Section_Whenreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As Equipas só a podem reclamar dentro deste período.`)
};

/**
* | output |
* | --- |
* | "Teams can claim it only inside this window." |
*
* @param {Mission_Manage_Section_Whenreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_section_whenreason1 = /** @type {((inputs?: Mission_Manage_Section_Whenreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Section_Whenreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_section_whenreason1(inputs)
	return en_mission_manage_section_whenreason1(inputs)
});
export { mission_manage_section_whenreason1 as "mission.manage.section.whenReason" }
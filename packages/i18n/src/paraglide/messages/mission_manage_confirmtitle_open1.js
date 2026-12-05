/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Confirmtitle_Open1Inputs */

const en_mission_manage_confirmtitle_open1 = /** @type {(inputs: Mission_Manage_Confirmtitle_Open1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open this mission?`)
};

const pt_mission_manage_confirmtitle_open1 = /** @type {(inputs: Mission_Manage_Confirmtitle_Open1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abrir esta missão?`)
};

/**
* | output |
* | --- |
* | "Open this mission?" |
*
* @param {Mission_Manage_Confirmtitle_Open1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_confirmtitle_open1 = /** @type {((inputs?: Mission_Manage_Confirmtitle_Open1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Confirmtitle_Open1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_confirmtitle_open1(inputs)
	return en_mission_manage_confirmtitle_open1(inputs)
});
export { mission_manage_confirmtitle_open1 as "mission.manage.confirmTitle.open" }
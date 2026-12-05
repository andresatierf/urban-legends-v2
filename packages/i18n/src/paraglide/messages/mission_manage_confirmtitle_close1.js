/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Confirmtitle_Close1Inputs */

const en_mission_manage_confirmtitle_close1 = /** @type {(inputs: Mission_Manage_Confirmtitle_Close1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Close this mission?`)
};

const pt_mission_manage_confirmtitle_close1 = /** @type {(inputs: Mission_Manage_Confirmtitle_Close1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fechar esta missão?`)
};

/**
* | output |
* | --- |
* | "Close this mission?" |
*
* @param {Mission_Manage_Confirmtitle_Close1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_confirmtitle_close1 = /** @type {((inputs?: Mission_Manage_Confirmtitle_Close1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Confirmtitle_Close1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_confirmtitle_close1(inputs)
	return en_mission_manage_confirmtitle_close1(inputs)
});
export { mission_manage_confirmtitle_close1 as "mission.manage.confirmTitle.close" }
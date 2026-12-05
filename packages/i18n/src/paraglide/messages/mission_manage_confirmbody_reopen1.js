/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Confirmbody_Reopen1Inputs */

const en_mission_manage_confirmbody_reopen1 = /** @type {(inputs: Mission_Manage_Confirmbody_Reopen1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams can claim it again. Players aren't notified again.`)
};

const pt_mission_manage_confirmbody_reopen1 = /** @type {(inputs: Mission_Manage_Confirmbody_Reopen1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As Equipas podem voltar a reivindicá-la. Os Jogadores não são notificados de novo.`)
};

/**
* | output |
* | --- |
* | "Teams can claim it again. Players aren't notified again." |
*
* @param {Mission_Manage_Confirmbody_Reopen1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_confirmbody_reopen1 = /** @type {((inputs?: Mission_Manage_Confirmbody_Reopen1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Confirmbody_Reopen1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_confirmbody_reopen1(inputs)
	return en_mission_manage_confirmbody_reopen1(inputs)
});
export { mission_manage_confirmbody_reopen1 as "mission.manage.confirmBody.reopen" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Confirmbody_Open1Inputs */

const en_mission_manage_confirmbody_open1 = /** @type {(inputs: Mission_Manage_Confirmbody_Open1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Every Player is notified and Teams can claim it. An opened mission can't be deleted.`)
};

const pt_mission_manage_confirmbody_open1 = /** @type {(inputs: Mission_Manage_Confirmbody_Open1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todos os Jogadores são notificados e as Equipas podem reivindicá-la. Uma missão aberta não pode ser eliminada.`)
};

/**
* | output |
* | --- |
* | "Every Player is notified and Teams can claim it. An opened mission can't be deleted." |
*
* @param {Mission_Manage_Confirmbody_Open1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_confirmbody_open1 = /** @type {((inputs?: Mission_Manage_Confirmbody_Open1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Confirmbody_Open1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_confirmbody_open1(inputs)
	return en_mission_manage_confirmbody_open1(inputs)
});
export { mission_manage_confirmbody_open1 as "mission.manage.confirmBody.open" }
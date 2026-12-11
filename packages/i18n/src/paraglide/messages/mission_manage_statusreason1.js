/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Statusreason1Inputs */

const en_mission_manage_statusreason1 = /** @type {(inputs: Mission_Manage_Statusreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams see an open Mission; a closed one takes no new claims.`)
};

const pt_mission_manage_statusreason1 = /** @type {(inputs: Mission_Manage_Statusreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As Equipas veem uma Missão aberta; uma fechada não aceita novas reclamações.`)
};

/**
* | output |
* | --- |
* | "Teams see an open Mission; a closed one takes no new claims." |
*
* @param {Mission_Manage_Statusreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_statusreason1 = /** @type {((inputs?: Mission_Manage_Statusreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Statusreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_statusreason1(inputs)
	return en_mission_manage_statusreason1(inputs)
});
export { mission_manage_statusreason1 as "mission.manage.statusReason" }
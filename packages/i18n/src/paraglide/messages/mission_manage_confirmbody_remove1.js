/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Confirmbody_Remove1Inputs */

const en_mission_manage_confirmbody_remove1 = /** @type {(inputs: Mission_Manage_Confirmbody_Remove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The mission is deleted. This can't be undone.`)
};

const pt_mission_manage_confirmbody_remove1 = /** @type {(inputs: Mission_Manage_Confirmbody_Remove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A missão é eliminada. Isto não pode ser desfeito.`)
};

/**
* | output |
* | --- |
* | "The mission is deleted. This can't be undone." |
*
* @param {Mission_Manage_Confirmbody_Remove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_confirmbody_remove1 = /** @type {((inputs?: Mission_Manage_Confirmbody_Remove1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Confirmbody_Remove1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_confirmbody_remove1(inputs)
	return en_mission_manage_confirmbody_remove1(inputs)
});
export { mission_manage_confirmbody_remove1 as "mission.manage.confirmBody.remove" }
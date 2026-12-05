/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Confirmbody_Closenonepending3Inputs */

const en_mission_manage_confirmbody_closenonepending3 = /** @type {(inputs: Mission_Manage_Confirmbody_Closenonepending3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams can no longer claim it. No claims are pending review.`)
};

const pt_mission_manage_confirmbody_closenonepending3 = /** @type {(inputs: Mission_Manage_Confirmbody_Closenonepending3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As Equipas deixam de a poder reivindicar. Nenhum pedido aguarda revisão.`)
};

/**
* | output |
* | --- |
* | "Teams can no longer claim it. No claims are pending review." |
*
* @param {Mission_Manage_Confirmbody_Closenonepending3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_confirmbody_closenonepending3 = /** @type {((inputs?: Mission_Manage_Confirmbody_Closenonepending3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Confirmbody_Closenonepending3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_confirmbody_closenonepending3(inputs)
	return en_mission_manage_confirmbody_closenonepending3(inputs)
});
export { mission_manage_confirmbody_closenonepending3 as "mission.manage.confirmBody.closeNonePending" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Action_RemoveInputs */

const en_mission_manage_action_remove = /** @type {(inputs: Mission_Manage_Action_RemoveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Delete draft`)
};

const pt_mission_manage_action_remove = /** @type {(inputs: Mission_Manage_Action_RemoveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eliminar rascunho`)
};

/**
* | output |
* | --- |
* | "Delete draft" |
*
* @param {Mission_Manage_Action_RemoveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_action_remove = /** @type {((inputs?: Mission_Manage_Action_RemoveInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Action_RemoveInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_action_remove(inputs)
	return en_mission_manage_action_remove(inputs)
});
export { mission_manage_action_remove as "mission.manage.action.remove" }
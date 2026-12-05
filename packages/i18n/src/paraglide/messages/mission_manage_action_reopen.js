/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Action_ReopenInputs */

const en_mission_manage_action_reopen = /** @type {(inputs: Mission_Manage_Action_ReopenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reopen`)
};

const pt_mission_manage_action_reopen = /** @type {(inputs: Mission_Manage_Action_ReopenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reabrir`)
};

/**
* | output |
* | --- |
* | "Reopen" |
*
* @param {Mission_Manage_Action_ReopenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_action_reopen = /** @type {((inputs?: Mission_Manage_Action_ReopenInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Action_ReopenInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_action_reopen(inputs)
	return en_mission_manage_action_reopen(inputs)
});
export { mission_manage_action_reopen as "mission.manage.action.reopen" }
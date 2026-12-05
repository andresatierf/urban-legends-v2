/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_RemovedInputs */

const en_mission_manage_removed = /** @type {(inputs: Mission_Manage_RemovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission deleted.`)
};

const pt_mission_manage_removed = /** @type {(inputs: Mission_Manage_RemovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão eliminada.`)
};

/**
* | output |
* | --- |
* | "Mission deleted." |
*
* @param {Mission_Manage_RemovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_removed = /** @type {((inputs?: Mission_Manage_RemovedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_RemovedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_removed(inputs)
	return en_mission_manage_removed(inputs)
});
export { mission_manage_removed as "mission.manage.removed" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_SavedInputs */

const en_mission_manage_saved = /** @type {(inputs: Mission_Manage_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission saved.`)
};

const pt_mission_manage_saved = /** @type {(inputs: Mission_Manage_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão guardada.`)
};

/**
* | output |
* | --- |
* | "Mission saved." |
*
* @param {Mission_Manage_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_saved = /** @type {((inputs?: Mission_Manage_SavedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_SavedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_saved(inputs)
	return en_mission_manage_saved(inputs)
});
export { mission_manage_saved as "mission.manage.saved" }
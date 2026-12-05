/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_SaveInputs */

const en_mission_manage_save = /** @type {(inputs: Mission_Manage_SaveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save changes`)
};

const pt_mission_manage_save = /** @type {(inputs: Mission_Manage_SaveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guardar alterações`)
};

/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Mission_Manage_SaveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_save = /** @type {((inputs?: Mission_Manage_SaveInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_SaveInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_save(inputs)
	return en_mission_manage_save(inputs)
});
export { mission_manage_save as "mission.manage.save" }
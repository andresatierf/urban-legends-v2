/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_CreatedInputs */

const en_mission_manage_created = /** @type {(inputs: Mission_Manage_CreatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission created.`)
};

const pt_mission_manage_created = /** @type {(inputs: Mission_Manage_CreatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão criada.`)
};

/**
* | output |
* | --- |
* | "Mission created." |
*
* @param {Mission_Manage_CreatedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_created = /** @type {((inputs?: Mission_Manage_CreatedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_CreatedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_created(inputs)
	return en_mission_manage_created(inputs)
});
export { mission_manage_created as "mission.manage.created" }
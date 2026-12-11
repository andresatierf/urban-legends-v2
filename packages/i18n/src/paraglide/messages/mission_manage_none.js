/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_NoneInputs */

const en_mission_manage_none = /** @type {(inputs: Mission_Manage_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No missions yet. A new mission starts as a draft that Teams don't see.`)
};

const pt_mission_manage_none = /** @type {(inputs: Mission_Manage_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem missões. Uma missão nova começa como rascunho, que as equipas não veem.`)
};

/**
* | output |
* | --- |
* | "No missions yet. A new mission starts as a draft that Teams don't see." |
*
* @param {Mission_Manage_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_none = /** @type {((inputs?: Mission_Manage_NoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_NoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_none(inputs)
	return en_mission_manage_none(inputs)
});
export { mission_manage_none as "mission.manage.none" }
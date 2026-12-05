/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_CreateInputs */

const en_mission_manage_create = /** @type {(inputs: Mission_Manage_CreateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Create mission`)
};

const pt_mission_manage_create = /** @type {(inputs: Mission_Manage_CreateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Criar missão`)
};

/**
* | output |
* | --- |
* | "Create mission" |
*
* @param {Mission_Manage_CreateInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_create = /** @type {((inputs?: Mission_Manage_CreateInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_CreateInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_create(inputs)
	return en_mission_manage_create(inputs)
});
export { mission_manage_create as "mission.manage.create" }
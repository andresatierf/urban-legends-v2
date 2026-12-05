/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Emptybody1Inputs */

const en_mission_manage_emptybody1 = /** @type {(inputs: Mission_Manage_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A new mission starts as a draft that Teams don't see.`)
};

const pt_mission_manage_emptybody1 = /** @type {(inputs: Mission_Manage_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uma missão nova começa como rascunho, que as Equipas não veem.`)
};

/**
* | output |
* | --- |
* | "A new mission starts as a draft that Teams don't see." |
*
* @param {Mission_Manage_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_emptybody1 = /** @type {((inputs?: Mission_Manage_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_emptybody1(inputs)
	return en_mission_manage_emptybody1(inputs)
});
export { mission_manage_emptybody1 as "mission.manage.emptyBody" }
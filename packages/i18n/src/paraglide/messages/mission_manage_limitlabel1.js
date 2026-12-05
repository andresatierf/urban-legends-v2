/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Limitlabel1Inputs */

const en_mission_manage_limitlabel1 = /** @type {(inputs: Mission_Manage_Limitlabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completions per team`)
};

const pt_mission_manage_limitlabel1 = /** @type {(inputs: Mission_Manage_Limitlabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conclusões por equipa`)
};

/**
* | output |
* | --- |
* | "Completions per team" |
*
* @param {Mission_Manage_Limitlabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_limitlabel1 = /** @type {((inputs?: Mission_Manage_Limitlabel1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Limitlabel1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_limitlabel1(inputs)
	return en_mission_manage_limitlabel1(inputs)
});
export { mission_manage_limitlabel1 as "mission.manage.limitLabel" }
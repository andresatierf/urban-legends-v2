/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Recordcompletion_Teamrequired2Inputs */

const en_mission_recordcompletion_teamrequired2 = /** @type {(inputs: Mission_Recordcompletion_Teamrequired2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Choose the Team that completed the mission.`)
};

const pt_mission_recordcompletion_teamrequired2 = /** @type {(inputs: Mission_Recordcompletion_Teamrequired2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escolhe a equipa que completou a missão.`)
};

/**
* | output |
* | --- |
* | "Choose the Team that completed the mission." |
*
* @param {Mission_Recordcompletion_Teamrequired2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_recordcompletion_teamrequired2 = /** @type {((inputs?: Mission_Recordcompletion_Teamrequired2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Recordcompletion_Teamrequired2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_recordcompletion_teamrequired2(inputs)
	return en_mission_recordcompletion_teamrequired2(inputs)
});
export { mission_recordcompletion_teamrequired2 as "mission.recordCompletion.teamRequired" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Recordcompletion_Team1Inputs */

const en_mission_recordcompletion_team1 = /** @type {(inputs: Mission_Recordcompletion_Team1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team`)
};

const pt_mission_recordcompletion_team1 = /** @type {(inputs: Mission_Recordcompletion_Team1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipa`)
};

/**
* | output |
* | --- |
* | "Team" |
*
* @param {Mission_Recordcompletion_Team1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_recordcompletion_team1 = /** @type {((inputs?: Mission_Recordcompletion_Team1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Recordcompletion_Team1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_recordcompletion_team1(inputs)
	return en_mission_recordcompletion_team1(inputs)
});
export { mission_recordcompletion_team1 as "mission.recordCompletion.team" }
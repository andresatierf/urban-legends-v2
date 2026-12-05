/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Claimblocked_Competitionnotactive3Inputs */

const en_mission_claimblocked_competitionnotactive3 = /** @type {(inputs: Mission_Claimblocked_Competitionnotactive3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missions can be claimed only while the competition is running.`)
};

const pt_mission_claimblocked_competitionnotactive3 = /** @type {(inputs: Mission_Claimblocked_Competitionnotactive3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Só é possível reclamar missões enquanto a competição decorre.`)
};

/**
* | output |
* | --- |
* | "Missions can be claimed only while the competition is running." |
*
* @param {Mission_Claimblocked_Competitionnotactive3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_claimblocked_competitionnotactive3 = /** @type {((inputs?: Mission_Claimblocked_Competitionnotactive3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Claimblocked_Competitionnotactive3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_claimblocked_competitionnotactive3(inputs)
	return en_mission_claimblocked_competitionnotactive3(inputs)
});
export { mission_claimblocked_competitionnotactive3 as "mission.claimBlocked.competitionNotActive" }
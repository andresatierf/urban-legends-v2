/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Claimblocked_Notonteam3Inputs */

const en_mission_claimblocked_notonteam3 = /** @type {(inputs: Mission_Claimblocked_Notonteam3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Only Players can claim missions.`)
};

const pt_mission_claimblocked_notonteam3 = /** @type {(inputs: Mission_Claimblocked_Notonteam3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Só os jogadores podem reclamar missões.`)
};

/**
* | output |
* | --- |
* | "Only Players can claim missions." |
*
* @param {Mission_Claimblocked_Notonteam3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_claimblocked_notonteam3 = /** @type {((inputs?: Mission_Claimblocked_Notonteam3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Claimblocked_Notonteam3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_claimblocked_notonteam3(inputs)
	return en_mission_claimblocked_notonteam3(inputs)
});
export { mission_claimblocked_notonteam3 as "mission.claimBlocked.notOnTeam" }
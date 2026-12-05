/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Claimblocked_Competitionended2Inputs */

const en_mission_claimblocked_competitionended2 = /** @type {(inputs: Mission_Claimblocked_Competitionended2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The competition has ended.`)
};

const pt_mission_claimblocked_competitionended2 = /** @type {(inputs: Mission_Claimblocked_Competitionended2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A competição terminou.`)
};

/**
* | output |
* | --- |
* | "The competition has ended." |
*
* @param {Mission_Claimblocked_Competitionended2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_claimblocked_competitionended2 = /** @type {((inputs?: Mission_Claimblocked_Competitionended2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Claimblocked_Competitionended2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_claimblocked_competitionended2(inputs)
	return en_mission_claimblocked_competitionended2(inputs)
});
export { mission_claimblocked_competitionended2 as "mission.claimBlocked.competitionEnded" }
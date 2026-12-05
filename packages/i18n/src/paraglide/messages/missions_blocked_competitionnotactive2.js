/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Blocked_Competitionnotactive2Inputs */

const en_missions_blocked_competitionnotactive2 = /** @type {(inputs: Missions_Blocked_Competitionnotactive2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missions can be claimed only while the competition is running.`)
};

const pt_missions_blocked_competitionnotactive2 = /** @type {(inputs: Missions_Blocked_Competitionnotactive2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Só é possível reclamar missões enquanto a competição decorre.`)
};

/**
* | output |
* | --- |
* | "Missions can be claimed only while the competition is running." |
*
* @param {Missions_Blocked_Competitionnotactive2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_blocked_competitionnotactive2 = /** @type {((inputs?: Missions_Blocked_Competitionnotactive2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Blocked_Competitionnotactive2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_blocked_competitionnotactive2(inputs)
	return en_missions_blocked_competitionnotactive2(inputs)
});
export { missions_blocked_competitionnotactive2 as "missions.blocked.competitionNotActive" }
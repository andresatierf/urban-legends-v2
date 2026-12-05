/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Blocked_Notonteam2Inputs */

const en_missions_blocked_notonteam2 = /** @type {(inputs: Missions_Blocked_Notonteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Only Players can claim missions.`)
};

const pt_missions_blocked_notonteam2 = /** @type {(inputs: Missions_Blocked_Notonteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Só os jogadores podem reclamar missões.`)
};

/**
* | output |
* | --- |
* | "Only Players can claim missions." |
*
* @param {Missions_Blocked_Notonteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_blocked_notonteam2 = /** @type {((inputs?: Missions_Blocked_Notonteam2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Blocked_Notonteam2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_blocked_notonteam2(inputs)
	return en_missions_blocked_notonteam2(inputs)
});
export { missions_blocked_notonteam2 as "missions.blocked.notOnTeam" }
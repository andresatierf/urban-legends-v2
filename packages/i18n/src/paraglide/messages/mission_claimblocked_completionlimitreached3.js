/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Claimblocked_Completionlimitreached3Inputs */

const en_mission_claimblocked_completionlimitreached3 = /** @type {(inputs: Mission_Claimblocked_Completionlimitreached3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team has used every completion of this mission.`)
};

const pt_mission_claimblocked_completionlimitreached3 = /** @type {(inputs: Mission_Claimblocked_Completionlimitreached3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa já usou todas as conclusões desta missão.`)
};

/**
* | output |
* | --- |
* | "Your team has used every completion of this mission." |
*
* @param {Mission_Claimblocked_Completionlimitreached3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_claimblocked_completionlimitreached3 = /** @type {((inputs?: Mission_Claimblocked_Completionlimitreached3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Claimblocked_Completionlimitreached3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_claimblocked_completionlimitreached3(inputs)
	return en_mission_claimblocked_completionlimitreached3(inputs)
});
export { mission_claimblocked_completionlimitreached3 as "mission.claimBlocked.completionLimitReached" }
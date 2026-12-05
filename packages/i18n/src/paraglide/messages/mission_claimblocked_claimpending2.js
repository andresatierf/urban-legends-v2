/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Claimblocked_Claimpending2Inputs */

const en_mission_claimblocked_claimpending2 = /** @type {(inputs: Mission_Claimblocked_Claimpending2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team already has a claim awaiting review.`)
};

const pt_mission_claimblocked_claimpending2 = /** @type {(inputs: Mission_Claimblocked_Claimpending2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa já tem um pedido a aguardar revisão.`)
};

/**
* | output |
* | --- |
* | "Your team already has a claim awaiting review." |
*
* @param {Mission_Claimblocked_Claimpending2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_claimblocked_claimpending2 = /** @type {((inputs?: Mission_Claimblocked_Claimpending2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Claimblocked_Claimpending2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_claimblocked_claimpending2(inputs)
	return en_mission_claimblocked_claimpending2(inputs)
});
export { mission_claimblocked_claimpending2 as "mission.claimBlocked.claimPending" }
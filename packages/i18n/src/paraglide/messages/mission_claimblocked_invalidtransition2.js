/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Claimblocked_Invalidtransition2Inputs */

const en_mission_claimblocked_invalidtransition2 = /** @type {(inputs: Mission_Claimblocked_Invalidtransition2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This mission isn't open for claims.`)
};

const pt_mission_claimblocked_invalidtransition2 = /** @type {(inputs: Mission_Claimblocked_Invalidtransition2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta missão não está aberta a pedidos.`)
};

/**
* | output |
* | --- |
* | "This mission isn't open for claims." |
*
* @param {Mission_Claimblocked_Invalidtransition2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_claimblocked_invalidtransition2 = /** @type {((inputs?: Mission_Claimblocked_Invalidtransition2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Claimblocked_Invalidtransition2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_claimblocked_invalidtransition2(inputs)
	return en_mission_claimblocked_invalidtransition2(inputs)
});
export { mission_claimblocked_invalidtransition2 as "mission.claimBlocked.invalidTransition" }
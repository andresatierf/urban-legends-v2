/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_State_ClaimableInputs */

const en_mission_state_claimable = /** @type {(inputs: Mission_State_ClaimableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claimable`)
};

const pt_mission_state_claimable = /** @type {(inputs: Mission_State_ClaimableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Disponível`)
};

/**
* | output |
* | --- |
* | "Claimable" |
*
* @param {Mission_State_ClaimableInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_state_claimable = /** @type {((inputs?: Mission_State_ClaimableInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_State_ClaimableInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_state_claimable(inputs)
	return en_mission_state_claimable(inputs)
});
export { mission_state_claimable as "mission.state.claimable" }
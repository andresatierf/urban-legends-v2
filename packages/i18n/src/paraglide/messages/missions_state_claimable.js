/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_State_ClaimableInputs */

const en_missions_state_claimable = /** @type {(inputs: Missions_State_ClaimableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claimable`)
};

const pt_missions_state_claimable = /** @type {(inputs: Missions_State_ClaimableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Disponível`)
};

/**
* | output |
* | --- |
* | "Claimable" |
*
* @param {Missions_State_ClaimableInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_state_claimable = /** @type {((inputs?: Missions_State_ClaimableInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_State_ClaimableInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_state_claimable(inputs)
	return en_missions_state_claimable(inputs)
});
export { missions_state_claimable as "missions.state.claimable" }
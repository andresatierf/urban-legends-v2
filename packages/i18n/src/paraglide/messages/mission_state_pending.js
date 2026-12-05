/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_State_PendingInputs */

const en_mission_state_pending = /** @type {(inputs: Mission_State_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending`)
};

const pt_mission_state_pending = /** @type {(inputs: Mission_State_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pendente`)
};

/**
* | output |
* | --- |
* | "Pending" |
*
* @param {Mission_State_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_state_pending = /** @type {((inputs?: Mission_State_PendingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_State_PendingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_state_pending(inputs)
	return en_mission_state_pending(inputs)
});
export { mission_state_pending as "mission.state.pending" }
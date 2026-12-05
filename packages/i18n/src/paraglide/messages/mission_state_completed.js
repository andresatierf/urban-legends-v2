/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_State_CompletedInputs */

const en_mission_state_completed = /** @type {(inputs: Mission_State_CompletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completed`)
};

const pt_mission_state_completed = /** @type {(inputs: Mission_State_CompletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Concluída`)
};

/**
* | output |
* | --- |
* | "Completed" |
*
* @param {Mission_State_CompletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_state_completed = /** @type {((inputs?: Mission_State_CompletedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_State_CompletedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_state_completed(inputs)
	return en_mission_state_completed(inputs)
});
export { mission_state_completed as "mission.state.completed" }
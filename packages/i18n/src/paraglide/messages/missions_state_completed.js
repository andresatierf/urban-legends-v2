/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_State_CompletedInputs */

const en_missions_state_completed = /** @type {(inputs: Missions_State_CompletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completed`)
};

const pt_missions_state_completed = /** @type {(inputs: Missions_State_CompletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Concluída`)
};

/**
* | output |
* | --- |
* | "Completed" |
*
* @param {Missions_State_CompletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_state_completed = /** @type {((inputs?: Missions_State_CompletedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_State_CompletedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_state_completed(inputs)
	return en_missions_state_completed(inputs)
});
export { missions_state_completed as "missions.state.completed" }
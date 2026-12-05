/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_State_PendingInputs */

const en_missions_state_pending = /** @type {(inputs: Missions_State_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending`)
};

const pt_missions_state_pending = /** @type {(inputs: Missions_State_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pendente`)
};

/**
* | output |
* | --- |
* | "Pending" |
*
* @param {Missions_State_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_state_pending = /** @type {((inputs?: Missions_State_PendingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_State_PendingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_state_pending(inputs)
	return en_missions_state_pending(inputs)
});
export { missions_state_pending as "missions.state.pending" }
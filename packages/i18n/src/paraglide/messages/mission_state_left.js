/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Mission_State_LeftInputs */

const en_mission_state_left = /** @type {(inputs: Mission_State_LeftInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} left`)
};

const pt_mission_state_left = /** @type {(inputs: Mission_State_LeftInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Faltam ${i?.count}`)
};

/**
* | output |
* | --- |
* | "{count} left" |
*
* @param {Mission_State_LeftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_state_left = /** @type {((inputs: Mission_State_LeftInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_State_LeftInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_state_left(inputs)
	return en_mission_state_left(inputs)
});
export { mission_state_left as "mission.state.left" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Missions_State_LeftInputs */

const en_missions_state_left = /** @type {(inputs: Missions_State_LeftInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} left`)
};

const pt_missions_state_left = /** @type {(inputs: Missions_State_LeftInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Faltam ${i?.count}`)
};

/**
* | output |
* | --- |
* | "{count} left" |
*
* @param {Missions_State_LeftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_state_left = /** @type {((inputs: Missions_State_LeftInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_State_LeftInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_state_left(inputs)
	return en_missions_state_left(inputs)
});
export { missions_state_left as "missions.state.left" }
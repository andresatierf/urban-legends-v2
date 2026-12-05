/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Mission_Claimedon1Inputs */

const en_mission_claimedon1 = /** @type {(inputs: Mission_Claimedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Claimed on ${i?.date}`)
};

const pt_mission_claimedon1 = /** @type {(inputs: Mission_Claimedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pedido a ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Claimed on {date}" |
*
* @param {Mission_Claimedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_claimedon1 = /** @type {((inputs: Mission_Claimedon1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Claimedon1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_claimedon1(inputs)
	return en_mission_claimedon1(inputs)
});
export { mission_claimedon1 as "mission.claimedOn" }
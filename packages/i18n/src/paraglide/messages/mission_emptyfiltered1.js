/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Emptyfiltered1Inputs */

const en_mission_emptyfiltered1 = /** @type {(inputs: Mission_Emptyfiltered1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No missions match this filter.`)
};

const pt_mission_emptyfiltered1 = /** @type {(inputs: Mission_Emptyfiltered1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhuma missão corresponde a este filtro.`)
};

/**
* | output |
* | --- |
* | "No missions match this filter." |
*
* @param {Mission_Emptyfiltered1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_emptyfiltered1 = /** @type {((inputs?: Mission_Emptyfiltered1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Emptyfiltered1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_emptyfiltered1(inputs)
	return en_mission_emptyfiltered1(inputs)
});
export { mission_emptyfiltered1 as "mission.emptyFiltered" }
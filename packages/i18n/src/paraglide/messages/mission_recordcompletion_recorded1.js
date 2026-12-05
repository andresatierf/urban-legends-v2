/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Recordcompletion_Recorded1Inputs */

const en_mission_recordcompletion_recorded1 = /** @type {(inputs: Mission_Recordcompletion_Recorded1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completion recorded.`)
};

const pt_mission_recordcompletion_recorded1 = /** @type {(inputs: Mission_Recordcompletion_Recorded1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conclusão registada.`)
};

/**
* | output |
* | --- |
* | "Completion recorded." |
*
* @param {Mission_Recordcompletion_Recorded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_recordcompletion_recorded1 = /** @type {((inputs?: Mission_Recordcompletion_Recorded1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Recordcompletion_Recorded1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_recordcompletion_recorded1(inputs)
	return en_mission_recordcompletion_recorded1(inputs)
});
export { mission_recordcompletion_recorded1 as "mission.recordCompletion.recorded" }
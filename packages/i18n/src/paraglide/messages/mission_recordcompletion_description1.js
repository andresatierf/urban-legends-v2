/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Recordcompletion_Description1Inputs */

const en_mission_recordcompletion_description1 = /** @type {(inputs: Mission_Recordcompletion_Description1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`For a completion you saw. The team gets the mission's points at once.`)
};

const pt_mission_recordcompletion_description1 = /** @type {(inputs: Mission_Recordcompletion_Description1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Para uma conclusão que testemunhaste. A equipa recebe os pontos da missão de imediato.`)
};

/**
* | output |
* | --- |
* | "For a completion you saw. The team gets the mission's points at once." |
*
* @param {Mission_Recordcompletion_Description1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_recordcompletion_description1 = /** @type {((inputs?: Mission_Recordcompletion_Description1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Recordcompletion_Description1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_recordcompletion_description1(inputs)
	return en_mission_recordcompletion_description1(inputs)
});
export { mission_recordcompletion_description1 as "mission.recordCompletion.description" }
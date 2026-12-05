/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Recordcompletion_Title1Inputs */

const en_mission_recordcompletion_title1 = /** @type {(inputs: Mission_Recordcompletion_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Record a completion`)
};

const pt_mission_recordcompletion_title1 = /** @type {(inputs: Mission_Recordcompletion_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registar uma conclusão`)
};

/**
* | output |
* | --- |
* | "Record a completion" |
*
* @param {Mission_Recordcompletion_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_recordcompletion_title1 = /** @type {((inputs?: Mission_Recordcompletion_Title1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Recordcompletion_Title1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_recordcompletion_title1(inputs)
	return en_mission_recordcompletion_title1(inputs)
});
export { mission_recordcompletion_title1 as "mission.recordCompletion.title" }
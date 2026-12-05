/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Recordcompletion_Action1Inputs */

const en_mission_recordcompletion_action1 = /** @type {(inputs: Mission_Recordcompletion_Action1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Record completion`)
};

const pt_mission_recordcompletion_action1 = /** @type {(inputs: Mission_Recordcompletion_Action1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registar conclusão`)
};

/**
* | output |
* | --- |
* | "Record completion" |
*
* @param {Mission_Recordcompletion_Action1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_recordcompletion_action1 = /** @type {((inputs?: Mission_Recordcompletion_Action1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Recordcompletion_Action1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_recordcompletion_action1(inputs)
	return en_mission_recordcompletion_action1(inputs)
});
export { mission_recordcompletion_action1 as "mission.recordCompletion.action" }
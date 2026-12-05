/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ left: NonNullable<unknown>, limit: NonNullable<unknown> }} Mission_Completionsleft1Inputs */

const en_mission_completionsleft1 = /** @type {(inputs: Mission_Completionsleft1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.left} of ${i?.limit} completions left`)
};

const pt_mission_completionsleft1 = /** @type {(inputs: Mission_Completionsleft1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Restam ${i?.left} de ${i?.limit} conclusões`)
};

/**
* | output |
* | --- |
* | "{left} of {limit} completions left" |
*
* @param {Mission_Completionsleft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_completionsleft1 = /** @type {((inputs: Mission_Completionsleft1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Completionsleft1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_completionsleft1(inputs)
	return en_mission_completionsleft1(inputs)
});
export { mission_completionsleft1 as "mission.completionsLeft" }
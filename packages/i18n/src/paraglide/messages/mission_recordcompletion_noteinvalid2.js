/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ max: NonNullable<unknown> }} Mission_Recordcompletion_Noteinvalid2Inputs */

const en_mission_recordcompletion_noteinvalid2 = /** @type {(inputs: Mission_Recordcompletion_Noteinvalid2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A note needs 1 to ${i?.max} characters.`)
};

const pt_mission_recordcompletion_noteinvalid2 = /** @type {(inputs: Mission_Recordcompletion_Noteinvalid2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A nota tem de ter entre 1 e ${i?.max} caracteres.`)
};

/**
* | output |
* | --- |
* | "A note needs 1 to {max} characters." |
*
* @param {Mission_Recordcompletion_Noteinvalid2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_recordcompletion_noteinvalid2 = /** @type {((inputs: Mission_Recordcompletion_Noteinvalid2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Recordcompletion_Noteinvalid2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_recordcompletion_noteinvalid2(inputs)
	return en_mission_recordcompletion_noteinvalid2(inputs)
});
export { mission_recordcompletion_noteinvalid2 as "mission.recordCompletion.noteInvalid" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Changedmeanwhile1Inputs */

const en_mission_changedmeanwhile1 = /** @type {(inputs: Mission_Changedmeanwhile1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This mission changed in the meantime. Check it and try again.`)
};

const pt_mission_changedmeanwhile1 = /** @type {(inputs: Mission_Changedmeanwhile1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta missão mudou entretanto. Verifique-a e tente de novo.`)
};

/**
* | output |
* | --- |
* | "This mission changed in the meantime. Check it and try again." |
*
* @param {Mission_Changedmeanwhile1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_changedmeanwhile1 = /** @type {((inputs?: Mission_Changedmeanwhile1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Changedmeanwhile1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_changedmeanwhile1(inputs)
	return en_mission_changedmeanwhile1(inputs)
});
export { mission_changedmeanwhile1 as "mission.changedMeanwhile" }
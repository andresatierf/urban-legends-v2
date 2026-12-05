/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_CriterionInputs */

const en_mission_criterion = /** @type {(inputs: Mission_CriterionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Criterion`)
};

const pt_mission_criterion = /** @type {(inputs: Mission_CriterionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Critério`)
};

/**
* | output |
* | --- |
* | "Criterion" |
*
* @param {Mission_CriterionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_criterion = /** @type {((inputs?: Mission_CriterionInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_CriterionInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_criterion(inputs)
	return en_mission_criterion(inputs)
});
export { mission_criterion as "mission.criterion" }
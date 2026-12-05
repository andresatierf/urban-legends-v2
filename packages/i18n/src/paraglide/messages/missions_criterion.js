/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_CriterionInputs */

const en_missions_criterion = /** @type {(inputs: Missions_CriterionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Criterion`)
};

const pt_missions_criterion = /** @type {(inputs: Missions_CriterionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Critério`)
};

/**
* | output |
* | --- |
* | "Criterion" |
*
* @param {Missions_CriterionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_criterion = /** @type {((inputs?: Missions_CriterionInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_CriterionInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_criterion(inputs)
	return en_missions_criterion(inputs)
});
export { missions_criterion as "missions.criterion" }
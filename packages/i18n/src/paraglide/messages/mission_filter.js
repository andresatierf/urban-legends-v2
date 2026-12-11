/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_FilterInputs */

const en_mission_filter = /** @type {(inputs: Mission_FilterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show`)
};

const pt_mission_filter = /** @type {(inputs: Mission_FilterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mostrar`)
};

/**
* | output |
* | --- |
* | "Show" |
*
* @param {Mission_FilterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_filter = /** @type {((inputs?: Mission_FilterInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_FilterInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_filter(inputs)
	return en_mission_filter(inputs)
});
export { mission_filter as "mission.filter" }
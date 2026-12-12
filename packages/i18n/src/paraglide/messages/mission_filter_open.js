/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Filter_OpenInputs */

const en_mission_filter_open = /** @type {(inputs: Mission_Filter_OpenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open`)
};

const pt_mission_filter_open = /** @type {(inputs: Mission_Filter_OpenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abertas`)
};

/**
* | output |
* | --- |
* | "Open" |
*
* @param {Mission_Filter_OpenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_filter_open = /** @type {((inputs?: Mission_Filter_OpenInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Filter_OpenInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_filter_open(inputs)
	return en_mission_filter_open(inputs)
});
export { mission_filter_open as "mission.filter.open" }
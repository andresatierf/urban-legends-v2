/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Filter_ClosedInputs */

const en_mission_filter_closed = /** @type {(inputs: Mission_Filter_ClosedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Closed`)
};

const pt_mission_filter_closed = /** @type {(inputs: Mission_Filter_ClosedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fechadas`)
};

/**
* | output |
* | --- |
* | "Closed" |
*
* @param {Mission_Filter_ClosedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_filter_closed = /** @type {((inputs?: Mission_Filter_ClosedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Filter_ClosedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_filter_closed(inputs)
	return en_mission_filter_closed(inputs)
});
export { mission_filter_closed as "mission.filter.closed" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Filter_AllInputs */

const en_mission_filter_all = /** @type {(inputs: Mission_Filter_AllInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`All missions`)
};

const pt_mission_filter_all = /** @type {(inputs: Mission_Filter_AllInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todas as missões`)
};

/**
* | output |
* | --- |
* | "All missions" |
*
* @param {Mission_Filter_AllInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_filter_all = /** @type {((inputs?: Mission_Filter_AllInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Filter_AllInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_filter_all(inputs)
	return en_mission_filter_all(inputs)
});
export { mission_filter_all as "mission.filter.all" }
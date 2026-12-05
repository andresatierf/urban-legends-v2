/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Status_OpenInputs */

const en_mission_status_open = /** @type {(inputs: Mission_Status_OpenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open`)
};

const pt_mission_status_open = /** @type {(inputs: Mission_Status_OpenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aberta`)
};

/**
* | output |
* | --- |
* | "Open" |
*
* @param {Mission_Status_OpenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_status_open = /** @type {((inputs?: Mission_Status_OpenInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Status_OpenInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_status_open(inputs)
	return en_mission_status_open(inputs)
});
export { mission_status_open as "mission.status.open" }
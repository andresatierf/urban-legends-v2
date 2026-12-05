/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Status_ClosedInputs */

const en_mission_status_closed = /** @type {(inputs: Mission_Status_ClosedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Closed`)
};

const pt_mission_status_closed = /** @type {(inputs: Mission_Status_ClosedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fechada`)
};

/**
* | output |
* | --- |
* | "Closed" |
*
* @param {Mission_Status_ClosedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_status_closed = /** @type {((inputs?: Mission_Status_ClosedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Status_ClosedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_status_closed(inputs)
	return en_mission_status_closed(inputs)
});
export { mission_status_closed as "mission.status.closed" }
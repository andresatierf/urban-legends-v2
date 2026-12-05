/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Status_OpenInputs */

const en_missions_status_open = /** @type {(inputs: Missions_Status_OpenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open`)
};

const pt_missions_status_open = /** @type {(inputs: Missions_Status_OpenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aberta`)
};

/**
* | output |
* | --- |
* | "Open" |
*
* @param {Missions_Status_OpenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_status_open = /** @type {((inputs?: Missions_Status_OpenInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Status_OpenInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_status_open(inputs)
	return en_missions_status_open(inputs)
});
export { missions_status_open as "missions.status.open" }
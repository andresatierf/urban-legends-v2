/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Status_ClosedInputs */

const en_missions_status_closed = /** @type {(inputs: Missions_Status_ClosedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Closed`)
};

const pt_missions_status_closed = /** @type {(inputs: Missions_Status_ClosedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fechada`)
};

/**
* | output |
* | --- |
* | "Closed" |
*
* @param {Missions_Status_ClosedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_status_closed = /** @type {((inputs?: Missions_Status_ClosedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Status_ClosedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_status_closed(inputs)
	return en_missions_status_closed(inputs)
});
export { missions_status_closed as "missions.status.closed" }
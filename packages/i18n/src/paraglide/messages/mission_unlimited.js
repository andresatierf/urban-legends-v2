/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_UnlimitedInputs */

const en_mission_unlimited = /** @type {(inputs: Mission_UnlimitedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No limit on completions`)
};

const pt_mission_unlimited = /** @type {(inputs: Mission_UnlimitedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sem limite de conclusões`)
};

/**
* | output |
* | --- |
* | "No limit on completions" |
*
* @param {Mission_UnlimitedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_unlimited = /** @type {((inputs?: Mission_UnlimitedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_UnlimitedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_unlimited(inputs)
	return en_mission_unlimited(inputs)
});
export { mission_unlimited as "mission.unlimited" }
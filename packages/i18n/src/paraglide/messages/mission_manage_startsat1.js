/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Startsat1Inputs */

const en_mission_manage_startsat1 = /** @type {(inputs: Mission_Manage_Startsat1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Starts`)
};

const pt_mission_manage_startsat1 = /** @type {(inputs: Mission_Manage_Startsat1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Começa`)
};

/**
* | output |
* | --- |
* | "Starts" |
*
* @param {Mission_Manage_Startsat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_startsat1 = /** @type {((inputs?: Mission_Manage_Startsat1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Startsat1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_startsat1(inputs)
	return en_mission_manage_startsat1(inputs)
});
export { mission_manage_startsat1 as "mission.manage.startsAt" }
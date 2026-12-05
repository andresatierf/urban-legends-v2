/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Endsat1Inputs */

const en_mission_manage_endsat1 = /** @type {(inputs: Mission_Manage_Endsat1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ends`)
};

const pt_mission_manage_endsat1 = /** @type {(inputs: Mission_Manage_Endsat1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Termina`)
};

/**
* | output |
* | --- |
* | "Ends" |
*
* @param {Mission_Manage_Endsat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_endsat1 = /** @type {((inputs?: Mission_Manage_Endsat1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Endsat1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_endsat1(inputs)
	return en_mission_manage_endsat1(inputs)
});
export { mission_manage_endsat1 as "mission.manage.endsAt" }
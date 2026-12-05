/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_UnlimitedInputs */

const en_mission_manage_unlimited = /** @type {(inputs: Mission_Manage_UnlimitedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unlimited`)
};

const pt_mission_manage_unlimited = /** @type {(inputs: Mission_Manage_UnlimitedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ilimitadas`)
};

/**
* | output |
* | --- |
* | "Unlimited" |
*
* @param {Mission_Manage_UnlimitedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_unlimited = /** @type {((inputs?: Mission_Manage_UnlimitedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_UnlimitedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_unlimited(inputs)
	return en_mission_manage_unlimited(inputs)
});
export { mission_manage_unlimited as "mission.manage.unlimited" }
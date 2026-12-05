/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_NewInputs */

const en_mission_manage_new = /** @type {(inputs: Mission_Manage_NewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`New mission`)
};

const pt_mission_manage_new = /** @type {(inputs: Mission_Manage_NewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nova missão`)
};

/**
* | output |
* | --- |
* | "New mission" |
*
* @param {Mission_Manage_NewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_new = /** @type {((inputs?: Mission_Manage_NewInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_NewInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_new(inputs)
	return en_mission_manage_new(inputs)
});
export { mission_manage_new as "mission.manage.new" }
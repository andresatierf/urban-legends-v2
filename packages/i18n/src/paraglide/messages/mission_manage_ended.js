/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_EndedInputs */

const en_mission_manage_ended = /** @type {(inputs: Mission_Manage_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This competition has ended, so its missions can no longer change.`)
};

const pt_mission_manage_ended = /** @type {(inputs: Mission_Manage_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta competição terminou, por isso as suas missões já não podem mudar.`)
};

/**
* | output |
* | --- |
* | "This competition has ended, so its missions can no longer change." |
*
* @param {Mission_Manage_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_ended = /** @type {((inputs?: Mission_Manage_EndedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_EndedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_ended(inputs)
	return en_mission_manage_ended(inputs)
});
export { mission_manage_ended as "mission.manage.ended" }
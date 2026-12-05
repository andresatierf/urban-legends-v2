/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Confirmtitle_Remove1Inputs */

const en_mission_manage_confirmtitle_remove1 = /** @type {(inputs: Mission_Manage_Confirmtitle_Remove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Delete this draft?`)
};

const pt_mission_manage_confirmtitle_remove1 = /** @type {(inputs: Mission_Manage_Confirmtitle_Remove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eliminar este rascunho?`)
};

/**
* | output |
* | --- |
* | "Delete this draft?" |
*
* @param {Mission_Manage_Confirmtitle_Remove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_confirmtitle_remove1 = /** @type {((inputs?: Mission_Manage_Confirmtitle_Remove1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Confirmtitle_Remove1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_confirmtitle_remove1(inputs)
	return en_mission_manage_confirmtitle_remove1(inputs)
});
export { mission_manage_confirmtitle_remove1 as "mission.manage.confirmTitle.remove" }
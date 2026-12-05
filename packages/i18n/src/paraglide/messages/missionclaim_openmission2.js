/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ title: NonNullable<unknown> }} Missionclaim_Openmission2Inputs */

const en_missionclaim_openmission2 = /** @type {(inputs: Missionclaim_Openmission2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Open mission ${i?.title}`)
};

const pt_missionclaim_openmission2 = /** @type {(inputs: Missionclaim_Openmission2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Abrir missão ${i?.title}`)
};

/**
* | output |
* | --- |
* | "Open mission {title}" |
*
* @param {Missionclaim_Openmission2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_openmission2 = /** @type {((inputs: Missionclaim_Openmission2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Openmission2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_openmission2(inputs)
	return en_missionclaim_openmission2(inputs)
});
export { missionclaim_openmission2 as "missionClaim.openMission" }
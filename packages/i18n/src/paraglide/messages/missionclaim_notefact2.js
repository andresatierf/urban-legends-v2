/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Notefact2Inputs */

const en_missionclaim_notefact2 = /** @type {(inputs: Missionclaim_Notefact2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Note`)
};

const pt_missionclaim_notefact2 = /** @type {(inputs: Missionclaim_Notefact2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nota`)
};

/**
* | output |
* | --- |
* | "Note" |
*
* @param {Missionclaim_Notefact2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_notefact2 = /** @type {((inputs?: Missionclaim_Notefact2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Notefact2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_notefact2(inputs)
	return en_missionclaim_notefact2(inputs)
});
export { missionclaim_notefact2 as "missionClaim.noteFact" }
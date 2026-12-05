/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Recordedbyreviewer3Inputs */

const en_missionclaim_recordedbyreviewer3 = /** @type {(inputs: Missionclaim_Recordedbyreviewer3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recorded by a reviewer`)
};

const pt_missionclaim_recordedbyreviewer3 = /** @type {(inputs: Missionclaim_Recordedbyreviewer3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registado por um revisor`)
};

/**
* | output |
* | --- |
* | "Recorded by a reviewer" |
*
* @param {Missionclaim_Recordedbyreviewer3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_recordedbyreviewer3 = /** @type {((inputs?: Missionclaim_Recordedbyreviewer3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Recordedbyreviewer3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_recordedbyreviewer3(inputs)
	return en_missionclaim_recordedbyreviewer3(inputs)
});
export { missionclaim_recordedbyreviewer3 as "missionClaim.recordedByReviewer" }
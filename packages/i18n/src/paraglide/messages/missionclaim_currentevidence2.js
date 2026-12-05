/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Currentevidence2Inputs */

const en_missionclaim_currentevidence2 = /** @type {(inputs: Missionclaim_Currentevidence2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The claim's evidence`)
};

const pt_missionclaim_currentevidence2 = /** @type {(inputs: Missionclaim_Currentevidence2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Provas do pedido`)
};

/**
* | output |
* | --- |
* | "The claim's evidence" |
*
* @param {Missionclaim_Currentevidence2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_currentevidence2 = /** @type {((inputs?: Missionclaim_Currentevidence2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Currentevidence2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_currentevidence2(inputs)
	return en_missionclaim_currentevidence2(inputs)
});
export { missionclaim_currentevidence2 as "missionClaim.currentEvidence" }
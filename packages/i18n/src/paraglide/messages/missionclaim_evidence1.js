/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Evidence1Inputs */

const en_missionclaim_evidence1 = /** @type {(inputs: Missionclaim_Evidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Evidence`)
};

const pt_missionclaim_evidence1 = /** @type {(inputs: Missionclaim_Evidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Provas`)
};

/**
* | output |
* | --- |
* | "Evidence" |
*
* @param {Missionclaim_Evidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_evidence1 = /** @type {((inputs?: Missionclaim_Evidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Evidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_evidence1(inputs)
	return en_missionclaim_evidence1(inputs)
});
export { missionclaim_evidence1 as "missionClaim.evidence" }
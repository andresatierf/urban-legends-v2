/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Section_Proofreason2Inputs */

const en_missionclaim_section_proofreason2 = /** @type {(inputs: Missionclaim_Section_Proofreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Photos that show the Mission was done.`)
};

const pt_missionclaim_section_proofreason2 = /** @type {(inputs: Missionclaim_Section_Proofreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fotos que mostram que a Missão foi feita.`)
};

/**
* | output |
* | --- |
* | "Photos that show the Mission was done." |
*
* @param {Missionclaim_Section_Proofreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_section_proofreason2 = /** @type {((inputs?: Missionclaim_Section_Proofreason2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Section_Proofreason2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_section_proofreason2(inputs)
	return en_missionclaim_section_proofreason2(inputs)
});
export { missionclaim_section_proofreason2 as "missionClaim.section.proofReason" }
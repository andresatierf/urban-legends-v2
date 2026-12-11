/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Section_Whatreason2Inputs */

const en_missionclaim_section_whatreason2 = /** @type {(inputs: Missionclaim_Section_Whatreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tell the Reviewer what the Team did.`)
};

const pt_missionclaim_section_whatreason2 = /** @type {(inputs: Missionclaim_Section_Whatreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conta ao Revisor o que a Equipa fez.`)
};

/**
* | output |
* | --- |
* | "Tell the Reviewer what the Team did." |
*
* @param {Missionclaim_Section_Whatreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_section_whatreason2 = /** @type {((inputs?: Missionclaim_Section_Whatreason2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Section_Whatreason2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_section_whatreason2(inputs)
	return en_missionclaim_section_whatreason2(inputs)
});
export { missionclaim_section_whatreason2 as "missionClaim.section.whatReason" }
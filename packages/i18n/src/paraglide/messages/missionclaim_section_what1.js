/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Section_What1Inputs */

const en_missionclaim_section_what1 = /** @type {(inputs: Missionclaim_Section_What1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`What`)
};

const pt_missionclaim_section_what1 = /** @type {(inputs: Missionclaim_Section_What1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O quê`)
};

/**
* | output |
* | --- |
* | "What" |
*
* @param {Missionclaim_Section_What1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_section_what1 = /** @type {((inputs?: Missionclaim_Section_What1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Section_What1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_section_what1(inputs)
	return en_missionclaim_section_what1(inputs)
});
export { missionclaim_section_what1 as "missionClaim.section.what" }
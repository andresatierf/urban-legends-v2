/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Nolinkableentries3Inputs */

const en_missionclaim_nolinkableentries3 = /** @type {(inputs: Missionclaim_Nolinkableentries3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team has no entries to link yet.`)
};

const pt_missionclaim_nolinkableentries3 = /** @type {(inputs: Missionclaim_Nolinkableentries3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa ainda não tem registos para ligar.`)
};

/**
* | output |
* | --- |
* | "Your team has no entries to link yet." |
*
* @param {Missionclaim_Nolinkableentries3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_nolinkableentries3 = /** @type {((inputs?: Missionclaim_Nolinkableentries3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Nolinkableentries3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_nolinkableentries3(inputs)
	return en_missionclaim_nolinkableentries3(inputs)
});
export { missionclaim_nolinkableentries3 as "missionClaim.noLinkableEntries" }
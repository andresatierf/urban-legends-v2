/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Section_Entriesreason2Inputs */

const en_missionclaim_section_entriesreason2 = /** @type {(inputs: Missionclaim_Section_Entriesreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Link the Team's Entries that show it.`)
};

const pt_missionclaim_section_entriesreason2 = /** @type {(inputs: Missionclaim_Section_Entriesreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Liga as Entradas da Equipa que o mostram.`)
};

/**
* | output |
* | --- |
* | "Link the Team's Entries that show it." |
*
* @param {Missionclaim_Section_Entriesreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_section_entriesreason2 = /** @type {((inputs?: Missionclaim_Section_Entriesreason2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Section_Entriesreason2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_section_entriesreason2(inputs)
	return en_missionclaim_section_entriesreason2(inputs)
});
export { missionclaim_section_entriesreason2 as "missionClaim.section.entriesReason" }
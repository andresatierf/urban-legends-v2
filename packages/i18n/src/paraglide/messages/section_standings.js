/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_StandingsInputs */

const en_section_standings = /** @type {(inputs: Section_StandingsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Standings`)
};

const pt_section_standings = /** @type {(inputs: Section_StandingsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Classificação`)
};

/**
* | output |
* | --- |
* | "Standings" |
*
* @param {Section_StandingsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_standings = /** @type {((inputs?: Section_StandingsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_StandingsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_standings(inputs)
	return en_section_standings(inputs)
});
export { section_standings as "section.standings" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_TeamsInputs */

const en_section_teams = /** @type {(inputs: Section_TeamsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams`)
};

const pt_section_teams = /** @type {(inputs: Section_TeamsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipas`)
};

/**
* | output |
* | --- |
* | "Teams" |
*
* @param {Section_TeamsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_teams = /** @type {((inputs?: Section_TeamsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_TeamsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_teams(inputs)
	return en_section_teams(inputs)
});
export { section_teams as "section.teams" }
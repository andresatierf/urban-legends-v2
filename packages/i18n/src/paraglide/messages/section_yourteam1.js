/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_Yourteam1Inputs */

const en_section_yourteam1 = /** @type {(inputs: Section_Yourteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team`)
};

const pt_section_yourteam1 = /** @type {(inputs: Section_Yourteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa`)
};

/**
* | output |
* | --- |
* | "Your team" |
*
* @param {Section_Yourteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_yourteam1 = /** @type {((inputs?: Section_Yourteam1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_Yourteam1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_yourteam1(inputs)
	return en_section_yourteam1(inputs)
});
export { section_yourteam1 as "section.yourTeam" }
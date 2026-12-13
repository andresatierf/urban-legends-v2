/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_Myteam1Inputs */

const en_section_myteam1 = /** @type {(inputs: Section_Myteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`My team`)
};

const pt_section_myteam1 = /** @type {(inputs: Section_Myteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A minha equipa`)
};

/**
* | output |
* | --- |
* | "My team" |
*
* @param {Section_Myteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_myteam1 = /** @type {((inputs?: Section_Myteam1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_Myteam1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_myteam1(inputs)
	return en_section_myteam1(inputs)
});
export { section_myteam1 as "section.myTeam" }
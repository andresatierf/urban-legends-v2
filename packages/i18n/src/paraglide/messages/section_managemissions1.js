/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_Managemissions1Inputs */

const en_section_managemissions1 = /** @type {(inputs: Section_Managemissions1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missions`)
};

const pt_section_managemissions1 = /** @type {(inputs: Section_Managemissions1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missões`)
};

/**
* | output |
* | --- |
* | "Missions" |
*
* @param {Section_Managemissions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_managemissions1 = /** @type {((inputs?: Section_Managemissions1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_Managemissions1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_managemissions1(inputs)
	return en_section_managemissions1(inputs)
});
export { section_managemissions1 as "section.manageMissions" }
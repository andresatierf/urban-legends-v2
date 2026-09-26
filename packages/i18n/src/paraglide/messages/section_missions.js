/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_MissionsInputs */

const en_section_missions = /** @type {(inputs: Section_MissionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missions`)
};

const pt_section_missions = /** @type {(inputs: Section_MissionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missões`)
};

/**
* | output |
* | --- |
* | "Missions" |
*
* @param {Section_MissionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_missions = /** @type {((inputs?: Section_MissionsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_MissionsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_missions(inputs)
	return en_section_missions(inputs)
});
export { section_missions as "section.missions" }
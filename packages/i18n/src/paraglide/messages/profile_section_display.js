/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Section_DisplayInputs */

const en_profile_section_display = /** @type {(inputs: Profile_Section_DisplayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Display`)
};

const pt_profile_section_display = /** @type {(inputs: Profile_Section_DisplayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Apresentação`)
};

/**
* | output |
* | --- |
* | "Display" |
*
* @param {Profile_Section_DisplayInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const profile_section_display = /** @type {((inputs?: Profile_Section_DisplayInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Section_DisplayInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_profile_section_display(inputs)
	return en_profile_section_display(inputs)
});
export { profile_section_display as "profile.section.display" }
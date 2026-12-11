/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Section_Displayreason1Inputs */

const en_profile_section_displayreason1 = /** @type {(inputs: Profile_Section_Displayreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`How dates, words and colours appear to you.`)
};

const pt_profile_section_displayreason1 = /** @type {(inputs: Profile_Section_Displayreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Como vês as datas, as palavras e as cores.`)
};

/**
* | output |
* | --- |
* | "How dates, words and colours appear to you." |
*
* @param {Profile_Section_Displayreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const profile_section_displayreason1 = /** @type {((inputs?: Profile_Section_Displayreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Section_Displayreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_profile_section_displayreason1(inputs)
	return en_profile_section_displayreason1(inputs)
});
export { profile_section_displayreason1 as "profile.section.displayReason" }
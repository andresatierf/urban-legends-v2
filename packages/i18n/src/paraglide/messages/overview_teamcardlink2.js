/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Teamcardlink2Inputs */

const en_overview_teamcardlink2 = /** @type {(inputs: Overview_Teamcardlink2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open team`)
};

const pt_overview_teamcardlink2 = /** @type {(inputs: Overview_Teamcardlink2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abrir equipa`)
};

/**
* | output |
* | --- |
* | "Open team" |
*
* @param {Overview_Teamcardlink2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_teamcardlink2 = /** @type {((inputs?: Overview_Teamcardlink2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Teamcardlink2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_teamcardlink2(inputs)
	return en_overview_teamcardlink2(inputs)
});
export { overview_teamcardlink2 as "overview.teamCardLink" }
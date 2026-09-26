/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Openonweb2Inputs */

const en_competition_openonweb2 = /** @type {(inputs: Competition_Openonweb2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open on the web`)
};

const pt_competition_openonweb2 = /** @type {(inputs: Competition_Openonweb2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abrir na web`)
};

/**
* | output |
* | --- |
* | "Open on the web" |
*
* @param {Competition_Openonweb2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_openonweb2 = /** @type {((inputs?: Competition_Openonweb2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Openonweb2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_openonweb2(inputs)
	return en_competition_openonweb2(inputs)
});
export { competition_openonweb2 as "competition.openOnWeb" }
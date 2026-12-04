/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_Finaltitle1Inputs */

const en_standings_finaltitle1 = /** @type {(inputs: Standings_Finaltitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Final standings`)
};

const pt_standings_finaltitle1 = /** @type {(inputs: Standings_Finaltitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Classificação final`)
};

/**
* | output |
* | --- |
* | "Final standings" |
*
* @param {Standings_Finaltitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_finaltitle1 = /** @type {((inputs?: Standings_Finaltitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_Finaltitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_finaltitle1(inputs)
	return en_standings_finaltitle1(inputs)
});
export { standings_finaltitle1 as "standings.finalTitle" }
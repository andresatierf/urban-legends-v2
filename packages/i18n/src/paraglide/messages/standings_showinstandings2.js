/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_Showinstandings2Inputs */

const en_standings_showinstandings2 = /** @type {(inputs: Standings_Showinstandings2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show in standings`)
};

const pt_standings_showinstandings2 = /** @type {(inputs: Standings_Showinstandings2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ver na classificação`)
};

/**
* | output |
* | --- |
* | "Show in standings" |
*
* @param {Standings_Showinstandings2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_showinstandings2 = /** @type {((inputs?: Standings_Showinstandings2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_Showinstandings2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_showinstandings2(inputs)
	return en_standings_showinstandings2(inputs)
});
export { standings_showinstandings2 as "standings.showInStandings" }
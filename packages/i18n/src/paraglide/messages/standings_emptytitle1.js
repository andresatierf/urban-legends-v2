/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_Emptytitle1Inputs */

const en_standings_emptytitle1 = /** @type {(inputs: Standings_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No standings yet`)
};

const pt_standings_emptytitle1 = /** @type {(inputs: Standings_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem classificação`)
};

/**
* | output |
* | --- |
* | "No standings yet" |
*
* @param {Standings_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_emptytitle1 = /** @type {((inputs?: Standings_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_emptytitle1(inputs)
	return en_standings_emptytitle1(inputs)
});
export { standings_emptytitle1 as "standings.emptyTitle" }
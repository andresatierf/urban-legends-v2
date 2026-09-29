/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_Yourteam1Inputs */

const en_standings_yourteam1 = /** @type {(inputs: Standings_Yourteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team`)
};

const pt_standings_yourteam1 = /** @type {(inputs: Standings_Yourteam1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa`)
};

/**
* | output |
* | --- |
* | "Your team" |
*
* @param {Standings_Yourteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_yourteam1 = /** @type {((inputs?: Standings_Yourteam1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_Yourteam1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_yourteam1(inputs)
	return en_standings_yourteam1(inputs)
});
export { standings_yourteam1 as "standings.yourTeam" }
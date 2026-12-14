/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Standings_History_Yourteam1Inputs */

const en_standings_history_yourteam1 = /** @type {(inputs: Standings_History_Yourteam1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} (your team)`)
};

const pt_standings_history_yourteam1 = /** @type {(inputs: Standings_History_Yourteam1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} (a tua equipa)`)
};

/**
* | output |
* | --- |
* | "{team} (your team)" |
*
* @param {Standings_History_Yourteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_history_yourteam1 = /** @type {((inputs: Standings_History_Yourteam1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_History_Yourteam1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_history_yourteam1(inputs)
	return en_standings_history_yourteam1(inputs)
});
export { standings_history_yourteam1 as "standings.history.yourTeam" }
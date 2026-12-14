/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown>, points: NonNullable<unknown> }} Standings_History_Yourteamtotal2Inputs */

const en_standings_history_yourteamtotal2 = /** @type {(inputs: Standings_History_Yourteamtotal2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Your team, ${i?.name}, has ${i?.points}.`)
};

const pt_standings_history_yourteamtotal2 = /** @type {(inputs: Standings_History_Yourteamtotal2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A tua equipa, ${i?.name}, tem ${i?.points}.`)
};

/**
* | output |
* | --- |
* | "Your team, {name}, has {points}." |
*
* @param {Standings_History_Yourteamtotal2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_history_yourteamtotal2 = /** @type {((inputs: Standings_History_Yourteamtotal2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_History_Yourteamtotal2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_history_yourteamtotal2(inputs)
	return en_standings_history_yourteamtotal2(inputs)
});
export { standings_history_yourteamtotal2 as "standings.history.yourTeamTotal" }
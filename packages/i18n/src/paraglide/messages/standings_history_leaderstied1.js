/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ names: NonNullable<unknown>, points: NonNullable<unknown> }} Standings_History_Leaderstied1Inputs */

const en_standings_history_leaderstied1 = /** @type {(inputs: Standings_History_Leaderstied1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.names} share the lead with ${i?.points}.`)
};

const pt_standings_history_leaderstied1 = /** @type {(inputs: Standings_History_Leaderstied1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.names} partilham a liderança com ${i?.points}.`)
};

/**
* | output |
* | --- |
* | "{names} share the lead with {points}." |
*
* @param {Standings_History_Leaderstied1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_history_leaderstied1 = /** @type {((inputs: Standings_History_Leaderstied1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_History_Leaderstied1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_history_leaderstied1(inputs)
	return en_standings_history_leaderstied1(inputs)
});
export { standings_history_leaderstied1 as "standings.history.leadersTied" }
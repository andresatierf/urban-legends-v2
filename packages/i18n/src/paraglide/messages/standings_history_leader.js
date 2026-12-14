/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown>, points: NonNullable<unknown> }} Standings_History_LeaderInputs */

const en_standings_history_leader = /** @type {(inputs: Standings_History_LeaderInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} leads with ${i?.points}.`)
};

const pt_standings_history_leader = /** @type {(inputs: Standings_History_LeaderInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} lidera com ${i?.points}.`)
};

/**
* | output |
* | --- |
* | "{name} leads with {points}." |
*
* @param {Standings_History_LeaderInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_history_leader = /** @type {((inputs: Standings_History_LeaderInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_History_LeaderInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_history_leader(inputs)
	return en_standings_history_leader(inputs)
});
export { standings_history_leader as "standings.history.leader" }
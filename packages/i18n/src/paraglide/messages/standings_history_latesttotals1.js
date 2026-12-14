/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_History_Latesttotals1Inputs */

const en_standings_history_latesttotals1 = /** @type {(inputs: Standings_History_Latesttotals1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Latest total per team`)
};

const pt_standings_history_latesttotals1 = /** @type {(inputs: Standings_History_Latesttotals1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Total mais recente por equipa`)
};

/**
* | output |
* | --- |
* | "Latest total per team" |
*
* @param {Standings_History_Latesttotals1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_history_latesttotals1 = /** @type {((inputs?: Standings_History_Latesttotals1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_History_Latesttotals1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_history_latesttotals1(inputs)
	return en_standings_history_latesttotals1(inputs)
});
export { standings_history_latesttotals1 as "standings.history.latestTotals" }
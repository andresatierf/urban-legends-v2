/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_History_Latesttotalstotal2Inputs */

const en_standings_history_latesttotalstotal2 = /** @type {(inputs: Standings_History_Latesttotalstotal2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Total points`)
};

const pt_standings_history_latesttotalstotal2 = /** @type {(inputs: Standings_History_Latesttotalstotal2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Total de pontos`)
};

/**
* | output |
* | --- |
* | "Total points" |
*
* @param {Standings_History_Latesttotalstotal2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_history_latesttotalstotal2 = /** @type {((inputs?: Standings_History_Latesttotalstotal2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_History_Latesttotalstotal2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_history_latesttotalstotal2(inputs)
	return en_standings_history_latesttotalstotal2(inputs)
});
export { standings_history_latesttotalstotal2 as "standings.history.latestTotalsTotal" }
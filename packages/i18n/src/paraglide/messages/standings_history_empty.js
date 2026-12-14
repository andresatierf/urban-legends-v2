/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_History_EmptyInputs */

const en_standings_history_empty = /** @type {(inputs: Standings_History_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No points yet`)
};

const pt_standings_history_empty = /** @type {(inputs: Standings_History_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem pontos`)
};

/**
* | output |
* | --- |
* | "No points yet" |
*
* @param {Standings_History_EmptyInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_history_empty = /** @type {((inputs?: Standings_History_EmptyInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_History_EmptyInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_history_empty(inputs)
	return en_standings_history_empty(inputs)
});
export { standings_history_empty as "standings.history.empty" }
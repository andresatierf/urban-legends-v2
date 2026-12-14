/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_History_TitleInputs */

const en_standings_history_title = /** @type {(inputs: Standings_History_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Points over time`)
};

const pt_standings_history_title = /** @type {(inputs: Standings_History_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontos ao longo do tempo`)
};

/**
* | output |
* | --- |
* | "Points over time" |
*
* @param {Standings_History_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_history_title = /** @type {((inputs?: Standings_History_TitleInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_History_TitleInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_history_title(inputs)
	return en_standings_history_title(inputs)
});
export { standings_history_title as "standings.history.title" }
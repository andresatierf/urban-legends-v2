/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ rank: NonNullable<unknown> }} Standings_RankInputs */

const en_standings_rank = /** @type {(inputs: Standings_RankInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`#${i?.rank}`)
};

const pt_standings_rank = /** @type {(inputs: Standings_RankInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`#${i?.rank}`)
};

/**
* | output |
* | --- |
* | "#{rank}" |
*
* @param {Standings_RankInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_rank = /** @type {((inputs: Standings_RankInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_RankInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_rank(inputs)
	return en_standings_rank(inputs)
});
export { standings_rank as "standings.rank" }
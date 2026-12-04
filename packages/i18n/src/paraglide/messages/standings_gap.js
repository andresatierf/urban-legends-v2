/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ gap: NonNullable<unknown>, rank: NonNullable<unknown> }} Standings_GapInputs */

const en_standings_gap = /** @type {(inputs: Standings_GapInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`−${i?.gap} to #${i?.rank}`)
};

const pt_standings_gap = /** @type {(inputs: Standings_GapInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`−${i?.gap} para o #${i?.rank}`)
};

/**
* | output |
* | --- |
* | "−{gap} to #{rank}" |
*
* @param {Standings_GapInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_gap = /** @type {((inputs: Standings_GapInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_GapInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_gap(inputs)
	return en_standings_gap(inputs)
});
export { standings_gap as "standings.gap" }
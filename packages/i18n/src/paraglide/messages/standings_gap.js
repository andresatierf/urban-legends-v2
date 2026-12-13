/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ gap: NonNullable<unknown>, rank: NonNullable<unknown> }} Standings_GapInputs */

const en_standings_gap = /** @type {(inputs: Standings_GapInputs) => LocalizedString} */ (i) => {
	const gapText = registry.number("en", i?.gap, {});return /** @type {LocalizedString} */ (`−${gapText} to #${i?.rank}`)
};

const pt_standings_gap = /** @type {(inputs: Standings_GapInputs) => LocalizedString} */ (i) => {
	const gapText = registry.number("pt", i?.gap, {});return /** @type {LocalizedString} */ (`−${gapText} para o #${i?.rank}`)
};

/**
* | gap | output |
* | --- | --- |
* | * | "−{gapText} to #{rank}" |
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
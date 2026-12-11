/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ rank: NonNullable<unknown>, tie: NonNullable<unknown>, behind: NonNullable<unknown> }} Standings_LeadInputs */

const en_standings_lead = /** @type {(inputs: Standings_LeadInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Your team is #${i?.rank}${i?.tie}${i?.behind}.`)
};

const pt_standings_lead = /** @type {(inputs: Standings_LeadInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A tua equipa está em #${i?.rank}${i?.tie}${i?.behind}.`)
};

/**
* | output |
* | --- |
* | "Your team is #{rank}{tie}{behind}." |
*
* @param {Standings_LeadInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_lead = /** @type {((inputs: Standings_LeadInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_LeadInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_lead(inputs)
	return en_standings_lead(inputs)
});
export { standings_lead as "standings.lead" }
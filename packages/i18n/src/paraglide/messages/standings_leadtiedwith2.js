/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Standings_Leadtiedwith2Inputs */

const en_standings_leadtiedwith2 = /** @type {(inputs: Standings_Leadtiedwith2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (` (tied with ${i?.name})`)
};

const pt_standings_leadtiedwith2 = /** @type {(inputs: Standings_Leadtiedwith2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (` (empatada com ${i?.name})`)
};

/**
* | output |
* | --- |
* | "(tied with {name})" |
*
* @param {Standings_Leadtiedwith2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_leadtiedwith2 = /** @type {((inputs: Standings_Leadtiedwith2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_Leadtiedwith2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_leadtiedwith2(inputs)
	return en_standings_leadtiedwith2(inputs)
});
export { standings_leadtiedwith2 as "standings.leadTiedWith" }
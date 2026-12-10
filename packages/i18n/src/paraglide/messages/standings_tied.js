/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_TiedInputs */

const en_standings_tied = /** @type {(inputs: Standings_TiedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`tied`)
};

const pt_standings_tied = /** @type {(inputs: Standings_TiedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`empatada`)
};

/**
* | output |
* | --- |
* | "tied" |
*
* @param {Standings_TiedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_tied = /** @type {((inputs?: Standings_TiedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_TiedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_tied(inputs)
	return en_standings_tied(inputs)
});
export { standings_tied as "standings.tied" }
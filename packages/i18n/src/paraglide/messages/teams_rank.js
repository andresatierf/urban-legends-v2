/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_RankInputs */

const en_teams_rank = /** @type {(inputs: Teams_RankInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rank`)
};

const pt_teams_rank = /** @type {(inputs: Teams_RankInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Posição`)
};

/**
* | output |
* | --- |
* | "Rank" |
*
* @param {Teams_RankInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_rank = /** @type {((inputs?: Teams_RankInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_RankInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_rank(inputs)
	return en_teams_rank(inputs)
});
export { teams_rank as "teams.rank" }
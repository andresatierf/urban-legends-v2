/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_RankInputs */

const en_detail_rank = /** @type {(inputs: Detail_RankInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rank`)
};

const pt_detail_rank = /** @type {(inputs: Detail_RankInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Posição`)
};

/**
* | output |
* | --- |
* | "Rank" |
*
* @param {Detail_RankInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_rank = /** @type {((inputs?: Detail_RankInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_RankInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_rank(inputs)
	return en_detail_rank(inputs)
});
export { detail_rank as "detail.rank" }
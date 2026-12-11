export { detail_rank as "detail.rank" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_RankInputs = {};
/**
* | output |
* | --- |
* | "Rank" |
*
* @param {Detail_RankInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_rank: ((inputs?: Detail_RankInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_RankInputs, {
    locale?: "en" | "pt";
}, {}>;

export { teams_rank as "teams.rank" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_RankInputs = {};
/**
* | output |
* | --- |
* | "Rank" |
*
* @param {Teams_RankInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_rank: ((inputs?: Teams_RankInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_RankInputs, {
    locale?: "en" | "pt";
}, {}>;

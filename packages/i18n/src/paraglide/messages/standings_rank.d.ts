export { standings_rank as "standings.rank" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_RankInputs = {
    rank: NonNullable<unknown>;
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
declare const standings_rank: ((inputs: Standings_RankInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_RankInputs, {
    locale?: "en" | "pt";
}, {}>;

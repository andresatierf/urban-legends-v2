export { standings_history_latesttotalsteam2 as "standings.history.latestTotalsTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_Latesttotalsteam2Inputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Standings_History_Latesttotalsteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_latesttotalsteam2: ((inputs?: Standings_History_Latesttotalsteam2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_Latesttotalsteam2Inputs, {
    locale?: "en" | "pt";
}, {}>;

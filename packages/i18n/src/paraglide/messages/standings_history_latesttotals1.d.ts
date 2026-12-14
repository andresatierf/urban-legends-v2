export { standings_history_latesttotals1 as "standings.history.latestTotals" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_Latesttotals1Inputs = {};
/**
* | output |
* | --- |
* | "Latest total per team" |
*
* @param {Standings_History_Latesttotals1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_latesttotals1: ((inputs?: Standings_History_Latesttotals1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_Latesttotals1Inputs, {
    locale?: "en" | "pt";
}, {}>;

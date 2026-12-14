export { standings_history_latesttotalstotal2 as "standings.history.latestTotalsTotal" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_Latesttotalstotal2Inputs = {};
/**
* | output |
* | --- |
* | "Total points" |
*
* @param {Standings_History_Latesttotalstotal2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_latesttotalstotal2: ((inputs?: Standings_History_Latesttotalstotal2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_Latesttotalstotal2Inputs, {
    locale?: "en" | "pt";
}, {}>;

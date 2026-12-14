export { standings_history_yourteam1 as "standings.history.yourTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_Yourteam1Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{team} (your team)" |
*
* @param {Standings_History_Yourteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_yourteam1: ((inputs: Standings_History_Yourteam1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_Yourteam1Inputs, {
    locale?: "en" | "pt";
}, {}>;

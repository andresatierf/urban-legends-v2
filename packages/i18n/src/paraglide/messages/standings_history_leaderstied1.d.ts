export { standings_history_leaderstied1 as "standings.history.leadersTied" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_Leaderstied1Inputs = {
    names: NonNullable<unknown>;
    points: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{names} share the lead with {points}." |
*
* @param {Standings_History_Leaderstied1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_leaderstied1: ((inputs: Standings_History_Leaderstied1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_Leaderstied1Inputs, {
    locale?: "en" | "pt";
}, {}>;

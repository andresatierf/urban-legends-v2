export { standings_history_yourteamtotal2 as "standings.history.yourTeamTotal" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_Yourteamtotal2Inputs = {
    name: NonNullable<unknown>;
    points: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Your team, {name}, has {points}." |
*
* @param {Standings_History_Yourteamtotal2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_yourteamtotal2: ((inputs: Standings_History_Yourteamtotal2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_Yourteamtotal2Inputs, {
    locale?: "en" | "pt";
}, {}>;

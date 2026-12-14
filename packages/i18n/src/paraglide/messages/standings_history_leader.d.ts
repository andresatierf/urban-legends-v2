export { standings_history_leader as "standings.history.leader" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_LeaderInputs = {
    name: NonNullable<unknown>;
    points: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{name} leads with {points}." |
*
* @param {Standings_History_LeaderInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_leader: ((inputs: Standings_History_LeaderInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_LeaderInputs, {
    locale?: "en" | "pt";
}, {}>;

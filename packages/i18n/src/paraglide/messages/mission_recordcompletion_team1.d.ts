export { mission_recordcompletion_team1 as "mission.recordCompletion.team" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Team1Inputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Mission_Recordcompletion_Team1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_team1: ((inputs?: Mission_Recordcompletion_Team1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Team1Inputs, {
    locale?: "en" | "pt";
}, {}>;

export { missions_blocked_competitionnotactive2 as "missions.blocked.competitionNotActive" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Blocked_Competitionnotactive2Inputs = {};
/**
* | output |
* | --- |
* | "Missions can be claimed only while the competition is running." |
*
* @param {Missions_Blocked_Competitionnotactive2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_blocked_competitionnotactive2: ((inputs?: Missions_Blocked_Competitionnotactive2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Blocked_Competitionnotactive2Inputs, {
    locale?: "en" | "pt";
}, {}>;

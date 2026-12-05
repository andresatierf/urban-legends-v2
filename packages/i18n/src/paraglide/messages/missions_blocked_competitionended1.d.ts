export { missions_blocked_competitionended1 as "missions.blocked.competitionEnded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Blocked_Competitionended1Inputs = {};
/**
* | output |
* | --- |
* | "The competition has ended." |
*
* @param {Missions_Blocked_Competitionended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_blocked_competitionended1: ((inputs?: Missions_Blocked_Competitionended1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Blocked_Competitionended1Inputs, {
    locale?: "en" | "pt";
}, {}>;

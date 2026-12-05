export { mission_claimblocked_competitionended2 as "mission.claimBlocked.competitionEnded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Claimblocked_Competitionended2Inputs = {};
/**
* | output |
* | --- |
* | "The competition has ended." |
*
* @param {Mission_Claimblocked_Competitionended2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_claimblocked_competitionended2: ((inputs?: Mission_Claimblocked_Competitionended2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Claimblocked_Competitionended2Inputs, {
    locale?: "en" | "pt";
}, {}>;

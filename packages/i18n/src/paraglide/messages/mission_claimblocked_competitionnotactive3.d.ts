export { mission_claimblocked_competitionnotactive3 as "mission.claimBlocked.competitionNotActive" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Claimblocked_Competitionnotactive3Inputs = {};
/**
* | output |
* | --- |
* | "Missions can be claimed only while the competition is running." |
*
* @param {Mission_Claimblocked_Competitionnotactive3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_claimblocked_competitionnotactive3: ((inputs?: Mission_Claimblocked_Competitionnotactive3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Claimblocked_Competitionnotactive3Inputs, {
    locale?: "en" | "pt";
}, {}>;

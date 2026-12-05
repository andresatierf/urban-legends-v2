export { mission_claimblocked_notonteam3 as "mission.claimBlocked.notOnTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Claimblocked_Notonteam3Inputs = {};
/**
* | output |
* | --- |
* | "Only Players can claim missions." |
*
* @param {Mission_Claimblocked_Notonteam3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_claimblocked_notonteam3: ((inputs?: Mission_Claimblocked_Notonteam3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Claimblocked_Notonteam3Inputs, {
    locale?: "en" | "pt";
}, {}>;

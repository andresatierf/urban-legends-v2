export { mission_claimblocked_claimpending2 as "mission.claimBlocked.claimPending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Claimblocked_Claimpending2Inputs = {};
/**
* | output |
* | --- |
* | "Your team already has a claim awaiting review." |
*
* @param {Mission_Claimblocked_Claimpending2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_claimblocked_claimpending2: ((inputs?: Mission_Claimblocked_Claimpending2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Claimblocked_Claimpending2Inputs, {
    locale?: "en" | "pt";
}, {}>;

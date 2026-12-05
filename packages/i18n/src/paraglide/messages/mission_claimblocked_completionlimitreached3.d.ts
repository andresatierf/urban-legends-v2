export { mission_claimblocked_completionlimitreached3 as "mission.claimBlocked.completionLimitReached" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Claimblocked_Completionlimitreached3Inputs = {};
/**
* | output |
* | --- |
* | "Your team has no completions of this mission left." |
*
* @param {Mission_Claimblocked_Completionlimitreached3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_claimblocked_completionlimitreached3: ((inputs?: Mission_Claimblocked_Completionlimitreached3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Claimblocked_Completionlimitreached3Inputs, {
    locale?: "en" | "pt";
}, {}>;

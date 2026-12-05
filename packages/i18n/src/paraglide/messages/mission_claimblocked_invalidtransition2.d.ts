export { mission_claimblocked_invalidtransition2 as "mission.claimBlocked.invalidTransition" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Claimblocked_Invalidtransition2Inputs = {};
/**
* | output |
* | --- |
* | "This mission isn't open for claims." |
*
* @param {Mission_Claimblocked_Invalidtransition2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_claimblocked_invalidtransition2: ((inputs?: Mission_Claimblocked_Invalidtransition2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Claimblocked_Invalidtransition2Inputs, {
    locale?: "en" | "pt";
}, {}>;

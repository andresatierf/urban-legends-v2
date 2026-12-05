export { missionclaim_claimedon2 as "missionClaim.claimedOn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Claimedon2Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Claimed on {date}" |
*
* @param {Missionclaim_Claimedon2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_claimedon2: ((inputs: Missionclaim_Claimedon2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Claimedon2Inputs, {
    locale?: "en" | "pt";
}, {}>;

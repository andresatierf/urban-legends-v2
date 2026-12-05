export { missionclaim_claimedat2 as "missionClaim.claimedAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Claimedat2Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Claimed {date}" |
*
* @param {Missionclaim_Claimedat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_claimedat2: ((inputs: Missionclaim_Claimedat2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Claimedat2Inputs, {
    locale?: "en" | "pt";
}, {}>;

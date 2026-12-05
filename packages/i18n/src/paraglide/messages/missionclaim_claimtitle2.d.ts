export { missionclaim_claimtitle2 as "missionClaim.claimTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Claimtitle2Inputs = {
    title: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Claim {title}" |
*
* @param {Missionclaim_Claimtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_claimtitle2: ((inputs: Missionclaim_Claimtitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Claimtitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;

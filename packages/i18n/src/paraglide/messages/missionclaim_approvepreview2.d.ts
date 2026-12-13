export { missionclaim_approvepreview2 as "missionClaim.approvePreview" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Approvepreview2Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {countText} point." |
* | "other" | "Approving awards {countText} points." |
*
* @param {Missionclaim_Approvepreview2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_approvepreview2: ((inputs: Missionclaim_Approvepreview2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Approvepreview2Inputs, {
    locale?: "en" | "pt";
}, {}>;

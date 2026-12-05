export { missionclaim_rejecttitle2 as "missionClaim.rejectTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Rejecttitle2Inputs = {};
/**
* | output |
* | --- |
* | "Reject this claim" |
*
* @param {Missionclaim_Rejecttitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_rejecttitle2: ((inputs?: Missionclaim_Rejecttitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Rejecttitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;

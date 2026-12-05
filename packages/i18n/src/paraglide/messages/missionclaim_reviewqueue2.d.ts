export { missionclaim_reviewqueue2 as "missionClaim.reviewQueue" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Reviewqueue2Inputs = {};
/**
* | output |
* | --- |
* | "Claims to review" |
*
* @param {Missionclaim_Reviewqueue2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_reviewqueue2: ((inputs?: Missionclaim_Reviewqueue2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Reviewqueue2Inputs, {
    locale?: "en" | "pt";
}, {}>;

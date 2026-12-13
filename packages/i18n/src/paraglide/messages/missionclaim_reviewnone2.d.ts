export { missionclaim_reviewnone2 as "missionClaim.reviewNone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Reviewnone2Inputs = {};
/**
* | output |
* | --- |
* | "Nothing to review. Pending claims from the teams you review show up here, oldest first." |
*
* @param {Missionclaim_Reviewnone2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_reviewnone2: ((inputs?: Missionclaim_Reviewnone2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Reviewnone2Inputs, {
    locale?: "en" | "pt";
}, {}>;

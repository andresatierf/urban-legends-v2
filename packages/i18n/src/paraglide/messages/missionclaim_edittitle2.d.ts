export { missionclaim_edittitle2 as "missionClaim.editTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Edittitle2Inputs = {};
/**
* | output |
* | --- |
* | "Edit claim" |
*
* @param {Missionclaim_Edittitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_edittitle2: ((inputs?: Missionclaim_Edittitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Edittitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;

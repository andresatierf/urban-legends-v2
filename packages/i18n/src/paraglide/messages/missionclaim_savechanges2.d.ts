export { missionclaim_savechanges2 as "missionClaim.saveChanges" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Savechanges2Inputs = {};
/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Missionclaim_Savechanges2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_savechanges2: ((inputs?: Missionclaim_Savechanges2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Savechanges2Inputs, {
    locale?: "en" | "pt";
}, {}>;

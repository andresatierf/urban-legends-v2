export { missionclaim_notefact2 as "missionClaim.noteFact" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Notefact2Inputs = {};
/**
* | output |
* | --- |
* | "Note" |
*
* @param {Missionclaim_Notefact2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_notefact2: ((inputs?: Missionclaim_Notefact2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Notefact2Inputs, {
    locale?: "en" | "pt";
}, {}>;

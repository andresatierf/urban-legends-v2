export { missionclaim_note1 as "missionClaim.note" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Note1Inputs = {};
/**
* | output |
* | --- |
* | "Note (optional)" |
*
* @param {Missionclaim_Note1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_note1: ((inputs?: Missionclaim_Note1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Note1Inputs, {
    locale?: "en" | "pt";
}, {}>;

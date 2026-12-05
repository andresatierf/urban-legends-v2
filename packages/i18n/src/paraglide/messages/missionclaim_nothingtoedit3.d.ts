export { missionclaim_nothingtoedit3 as "missionClaim.nothingToEdit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Nothingtoedit3Inputs = {};
/**
* | output |
* | --- |
* | "There is nothing for you to edit on this claim." |
*
* @param {Missionclaim_Nothingtoedit3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_nothingtoedit3: ((inputs?: Missionclaim_Nothingtoedit3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Nothingtoedit3Inputs, {
    locale?: "en" | "pt";
}, {}>;

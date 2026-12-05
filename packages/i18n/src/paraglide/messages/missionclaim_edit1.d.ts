export { missionclaim_edit1 as "missionClaim.edit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Edit1Inputs = {};
/**
* | output |
* | --- |
* | "Edit claim" |
*
* @param {Missionclaim_Edit1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_edit1: ((inputs?: Missionclaim_Edit1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Edit1Inputs, {
    locale?: "en" | "pt";
}, {}>;

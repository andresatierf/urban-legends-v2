export { claim_edittitle1 as "claim.editTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Edittitle1Inputs = {};
/**
* | output |
* | --- |
* | "Edit claim" |
*
* @param {Claim_Edittitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_edittitle1: ((inputs?: Claim_Edittitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Edittitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;

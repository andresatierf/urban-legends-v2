export { claim_savechanges1 as "claim.saveChanges" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Savechanges1Inputs = {};
/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Claim_Savechanges1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_savechanges1: ((inputs?: Claim_Savechanges1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Savechanges1Inputs, {
    locale?: "en" | "pt";
}, {}>;

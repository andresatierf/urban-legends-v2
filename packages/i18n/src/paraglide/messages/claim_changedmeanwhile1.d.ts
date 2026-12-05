export { claim_changedmeanwhile1 as "claim.changedMeanwhile" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Changedmeanwhile1Inputs = {};
/**
* | output |
* | --- |
* | "This claim changed in the meantime. Check it and try again." |
*
* @param {Claim_Changedmeanwhile1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_changedmeanwhile1: ((inputs?: Claim_Changedmeanwhile1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Changedmeanwhile1Inputs, {
    locale?: "en" | "pt";
}, {}>;

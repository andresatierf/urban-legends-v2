export { claim_evidenceitem1 as "claim.evidenceItem" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Evidenceitem1Inputs = {
    index: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Evidence {index}" |
*
* @param {Claim_Evidenceitem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_evidenceitem1: ((inputs: Claim_Evidenceitem1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Evidenceitem1Inputs, {
    locale?: "en" | "pt";
}, {}>;

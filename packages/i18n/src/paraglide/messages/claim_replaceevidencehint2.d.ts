export { claim_replaceevidencehint2 as "claim.replaceEvidenceHint" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Replaceevidencehint2Inputs = {};
/**
* | output |
* | --- |
* | "Images picked here replace the claim's evidence; pick none to keep it." |
*
* @param {Claim_Replaceevidencehint2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_replaceevidencehint2: ((inputs?: Claim_Replaceevidencehint2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Replaceevidencehint2Inputs, {
    locale?: "en" | "pt";
}, {}>;

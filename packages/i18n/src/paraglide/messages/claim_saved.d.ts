export { claim_saved as "claim.saved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_SavedInputs = {};
/**
* | output |
* | --- |
* | "Claim updated." |
*
* @param {Claim_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_saved: ((inputs?: Claim_SavedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_SavedInputs, {
    locale?: "en" | "pt";
}, {}>;

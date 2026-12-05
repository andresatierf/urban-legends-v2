export { claim_recordedbyreviewer2 as "claim.recordedByReviewer" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Recordedbyreviewer2Inputs = {};
/**
* | output |
* | --- |
* | "Recorded by a reviewer" |
*
* @param {Claim_Recordedbyreviewer2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_recordedbyreviewer2: ((inputs?: Claim_Recordedbyreviewer2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Recordedbyreviewer2Inputs, {
    locale?: "en" | "pt";
}, {}>;

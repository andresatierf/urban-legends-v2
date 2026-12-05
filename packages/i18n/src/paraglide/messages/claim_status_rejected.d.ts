export { claim_status_rejected as "claim.status.rejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Status_RejectedInputs = {};
/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Claim_Status_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_status_rejected: ((inputs?: Claim_Status_RejectedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Status_RejectedInputs, {
    locale?: "en" | "pt";
}, {}>;

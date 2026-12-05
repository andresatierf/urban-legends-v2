export { claim_status_pending as "claim.status.pending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Status_PendingInputs = {};
/**
* | output |
* | --- |
* | "Pending review" |
*
* @param {Claim_Status_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_status_pending: ((inputs?: Claim_Status_PendingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Status_PendingInputs, {
    locale?: "en" | "pt";
}, {}>;

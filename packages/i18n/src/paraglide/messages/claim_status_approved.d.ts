export { claim_status_approved as "claim.status.approved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Status_ApprovedInputs = {};
/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Claim_Status_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_status_approved: ((inputs?: Claim_Status_ApprovedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Status_ApprovedInputs, {
    locale?: "en" | "pt";
}, {}>;

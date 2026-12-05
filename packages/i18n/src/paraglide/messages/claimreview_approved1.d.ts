export { claimreview_approved1 as "claimReview.approved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claimreview_Approved1Inputs = {};
/**
* | output |
* | --- |
* | "Claim approved." |
*
* @param {Claimreview_Approved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claimreview_approved1: ((inputs?: Claimreview_Approved1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claimreview_Approved1Inputs, {
    locale?: "en" | "pt";
}, {}>;

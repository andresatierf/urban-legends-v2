export { claimreview_approveagaintitle3 as "claimReview.approveAgainTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claimreview_Approveagaintitle3Inputs = {};
/**
* | output |
* | --- |
* | "Approve this claim again?" |
*
* @param {Claimreview_Approveagaintitle3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claimreview_approveagaintitle3: ((inputs?: Claimreview_Approveagaintitle3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claimreview_Approveagaintitle3Inputs, {
    locale?: "en" | "pt";
}, {}>;

export { claimreview_rejected1 as "claimReview.rejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claimreview_Rejected1Inputs = {};
/**
* | output |
* | --- |
* | "Claim rejected." |
*
* @param {Claimreview_Rejected1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claimreview_rejected1: ((inputs?: Claimreview_Rejected1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claimreview_Rejected1Inputs, {
    locale?: "en" | "pt";
}, {}>;

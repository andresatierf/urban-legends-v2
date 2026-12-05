export { claimreview_approvetitle2 as "claimReview.approveTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claimreview_Approvetitle2Inputs = {};
/**
* | output |
* | --- |
* | "Approve this claim?" |
*
* @param {Claimreview_Approvetitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claimreview_approvetitle2: ((inputs?: Claimreview_Approvetitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claimreview_Approvetitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;

export { claimreview_rejecttitle2 as "claimReview.rejectTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claimreview_Rejecttitle2Inputs = {};
/**
* | output |
* | --- |
* | "Reject this claim" |
*
* @param {Claimreview_Rejecttitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claimreview_rejecttitle2: ((inputs?: Claimreview_Rejecttitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claimreview_Rejecttitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;

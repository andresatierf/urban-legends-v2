export { claimreview_queuelabel2 as "claimReview.queueLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claimreview_Queuelabel2Inputs = {};
/**
* | output |
* | --- |
* | "Claims to review" |
*
* @param {Claimreview_Queuelabel2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claimreview_queuelabel2: ((inputs?: Claimreview_Queuelabel2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claimreview_Queuelabel2Inputs, {
    locale?: "en" | "pt";
}, {}>;

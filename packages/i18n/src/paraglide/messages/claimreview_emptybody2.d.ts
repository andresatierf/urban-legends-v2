export { claimreview_emptybody2 as "claimReview.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claimreview_Emptybody2Inputs = {};
/**
* | output |
* | --- |
* | "Pending claims from the teams you review show up here, oldest first." |
*
* @param {Claimreview_Emptybody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claimreview_emptybody2: ((inputs?: Claimreview_Emptybody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claimreview_Emptybody2Inputs, {
    locale?: "en" | "pt";
}, {}>;

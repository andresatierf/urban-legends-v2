export { claimreview_linkedcount2 as "claimReview.linkedCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claimreview_Linkedcount2Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} linked entry" |
* | "other" | "{count} linked entries" |
*
* @param {Claimreview_Linkedcount2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claimreview_linkedcount2: ((inputs: Claimreview_Linkedcount2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claimreview_Linkedcount2Inputs, {
    locale?: "en" | "pt";
}, {}>;

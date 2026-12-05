export { claimreview_preview1 as "claimReview.preview" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claimreview_Preview1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {count} point." |
* | "other" | "Approving awards {count} points." |
*
* @param {Claimreview_Preview1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claimreview_preview1: ((inputs: Claimreview_Preview1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claimreview_Preview1Inputs, {
    locale?: "en" | "pt";
}, {}>;

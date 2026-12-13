export { review_waitingfor1 as "review.waitingFor" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Waitingfor1Inputs = {
    duration: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Waiting {duration}" |
*
* @param {Review_Waitingfor1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_waitingfor1: ((inputs: Review_Waitingfor1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Waitingfor1Inputs, {
    locale?: "en" | "pt";
}, {}>;

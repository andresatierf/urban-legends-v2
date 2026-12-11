export { review_waiting as "review.waiting" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_WaitingInputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} waiting, oldest first" |
* | "other" | "{count} waiting, oldest first" |
*
* @param {Review_WaitingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_waiting: ((inputs: Review_WaitingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_WaitingInputs, {
    locale?: "en" | "pt";
}, {}>;

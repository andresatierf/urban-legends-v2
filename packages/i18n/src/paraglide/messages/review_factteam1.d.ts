export { review_factteam1 as "review.factTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Factteam1Inputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Review_Factteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_factteam1: ((inputs?: Review_Factteam1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Factteam1Inputs, {
    locale?: "en" | "pt";
}, {}>;

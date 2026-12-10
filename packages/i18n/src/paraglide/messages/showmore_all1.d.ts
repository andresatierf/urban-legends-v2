export { showmore_all1 as "showMore.all" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Showmore_All1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "All {count} shown" |
*
* @param {Showmore_All1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const showmore_all1: ((inputs: Showmore_All1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Showmore_All1Inputs, {
    locale?: "en" | "pt";
}, {}>;

export { showmore_shown1 as "showMore.shown" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Showmore_Shown1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} more shown" |
* | "other" | "{count} more shown" |
*
* @param {Showmore_Shown1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const showmore_shown1: ((inputs: Showmore_Shown1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Showmore_Shown1Inputs, {
    locale?: "en" | "pt";
}, {}>;

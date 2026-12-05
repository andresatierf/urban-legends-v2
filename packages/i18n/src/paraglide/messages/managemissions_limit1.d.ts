export { managemissions_limit1 as "manageMissions.limit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Limit1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} completion per team" |
* | "other" | "{count} completions per team" |
*
* @param {Managemissions_Limit1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_limit1: ((inputs: Managemissions_Limit1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Limit1Inputs, {
    locale?: "en" | "pt";
}, {}>;

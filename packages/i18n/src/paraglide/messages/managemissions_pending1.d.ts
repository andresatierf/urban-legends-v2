export { managemissions_pending1 as "manageMissions.pending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Pending1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending claim" |
* | "other" | "{count} pending claims" |
*
* @param {Managemissions_Pending1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_pending1: ((inputs: Managemissions_Pending1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Pending1Inputs, {
    locale?: "en" | "pt";
}, {}>;

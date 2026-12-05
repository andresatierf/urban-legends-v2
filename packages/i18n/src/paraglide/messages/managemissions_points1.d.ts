export { managemissions_points1 as "manageMissions.points" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Points1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} point" |
* | "other" | "{count} points" |
*
* @param {Managemissions_Points1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_points1: ((inputs: Managemissions_Points1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Points1Inputs, {
    locale?: "en" | "pt";
}, {}>;

export { standings_points as "standings.points" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_PointsInputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{countText} point" |
* | "other" | "{countText} points" |
*
* @param {Standings_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_points: ((inputs: Standings_PointsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_PointsInputs, {
    locale?: "en" | "pt";
}, {}>;

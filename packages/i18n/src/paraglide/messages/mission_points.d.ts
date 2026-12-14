export { mission_points as "mission.points" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_PointsInputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{countText} point" |
* | "other" | "{countText} points" |
*
* @param {Mission_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_points: ((inputs: Mission_PointsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_PointsInputs, {
    locale?: "en" | "pt";
}, {}>;

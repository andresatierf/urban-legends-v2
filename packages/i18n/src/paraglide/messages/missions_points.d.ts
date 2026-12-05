export { missions_points as "missions.points" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_PointsInputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} point" |
* | "other" | "{count} points" |
*
* @param {Missions_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_points: ((inputs: Missions_PointsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_PointsInputs, {
    locale?: "en" | "pt";
}, {}>;

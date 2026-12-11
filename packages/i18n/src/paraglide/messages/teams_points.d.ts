export { teams_points as "teams.points" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_PointsInputs = {};
/**
* | output |
* | --- |
* | "Points" |
*
* @param {Teams_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_points: ((inputs?: Teams_PointsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_PointsInputs, {
    locale?: "en" | "pt";
}, {}>;

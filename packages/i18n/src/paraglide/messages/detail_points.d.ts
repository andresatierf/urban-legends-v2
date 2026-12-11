export { detail_points as "detail.points" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_PointsInputs = {};
/**
* | output |
* | --- |
* | "Points" |
*
* @param {Detail_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_points: ((inputs?: Detail_PointsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_PointsInputs, {
    locale?: "en" | "pt";
}, {}>;

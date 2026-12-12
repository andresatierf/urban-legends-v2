export { detail_teamscompleted1 as "detail.teamsCompleted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_Teamscompleted1Inputs = {};
/**
* | output |
* | --- |
* | "Teams completed" |
*
* @param {Detail_Teamscompleted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_teamscompleted1: ((inputs?: Detail_Teamscompleted1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_Teamscompleted1Inputs, {
    locale?: "en" | "pt";
}, {}>;

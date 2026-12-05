export { managemissions_group_open1 as "manageMissions.group.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Group_Open1Inputs = {};
/**
* | output |
* | --- |
* | "Open" |
*
* @param {Managemissions_Group_Open1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_group_open1: ((inputs?: Managemissions_Group_Open1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Group_Open1Inputs, {
    locale?: "en" | "pt";
}, {}>;

export { managemissions_group_closed1 as "manageMissions.group.closed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Group_Closed1Inputs = {};
/**
* | output |
* | --- |
* | "Closed" |
*
* @param {Managemissions_Group_Closed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_group_closed1: ((inputs?: Managemissions_Group_Closed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Group_Closed1Inputs, {
    locale?: "en" | "pt";
}, {}>;

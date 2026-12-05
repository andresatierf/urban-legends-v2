export { managemissions_group_draft1 as "manageMissions.group.draft" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Group_Draft1Inputs = {};
/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Managemissions_Group_Draft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_group_draft1: ((inputs?: Managemissions_Group_Draft1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Group_Draft1Inputs, {
    locale?: "en" | "pt";
}, {}>;

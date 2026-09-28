export { teams_deletedon1 as "teams.deletedOn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Deletedon1Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Deleted on {date}" |
*
* @param {Teams_Deletedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_deletedon1: ((inputs: Teams_Deletedon1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Deletedon1Inputs, {
    locale?: "en" | "pt";
}, {}>;

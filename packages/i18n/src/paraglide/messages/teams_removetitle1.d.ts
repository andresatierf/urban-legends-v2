export { teams_removetitle1 as "teams.removeTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Removetitle1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove {name} from the Team?" |
*
* @param {Teams_Removetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_removetitle1: ((inputs: Teams_Removetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Removetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;

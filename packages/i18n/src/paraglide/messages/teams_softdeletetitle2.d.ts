export { teams_softdeletetitle2 as "teams.softDeleteTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Softdeletetitle2Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Delete {name}?" |
*
* @param {Teams_Softdeletetitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_softdeletetitle2: ((inputs: Teams_Softdeletetitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Softdeletetitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;

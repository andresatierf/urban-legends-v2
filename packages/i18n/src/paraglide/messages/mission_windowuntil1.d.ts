export { mission_windowuntil1 as "mission.windowUntil" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Windowuntil1Inputs = {
    end: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "until {end}" |
*
* @param {Mission_Windowuntil1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_windowuntil1: ((inputs: Mission_Windowuntil1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Windowuntil1Inputs, {
    locale?: "en" | "pt";
}, {}>;

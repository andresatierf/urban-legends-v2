export { missionclaim_openmission2 as "missionClaim.openMission" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Openmission2Inputs = {
    title: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Open mission {title}" |
*
* @param {Missionclaim_Openmission2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_openmission2: ((inputs: Missionclaim_Openmission2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Openmission2Inputs, {
    locale?: "en" | "pt";
}, {}>;

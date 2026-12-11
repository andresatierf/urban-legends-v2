export { mission_manage_section_what as "mission.manage.section.what" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Section_WhatInputs = {};
/**
* | output |
* | --- |
* | "What" |
*
* @param {Mission_Manage_Section_WhatInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_section_what: ((inputs?: Mission_Manage_Section_WhatInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Section_WhatInputs, {
    locale?: "en" | "pt";
}, {}>;

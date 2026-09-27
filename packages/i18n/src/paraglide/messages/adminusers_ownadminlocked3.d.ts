export { adminusers_ownadminlocked3 as "adminUsers.ownAdminLocked" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Adminusers_Ownadminlocked3Inputs = {};
/**
* | output |
* | --- |
* | "You can't remove your own Admin role." |
*
* @param {Adminusers_Ownadminlocked3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const adminusers_ownadminlocked3: ((inputs?: Adminusers_Ownadminlocked3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Adminusers_Ownadminlocked3Inputs, {
    locale?: "en" | "pt";
}, {}>;

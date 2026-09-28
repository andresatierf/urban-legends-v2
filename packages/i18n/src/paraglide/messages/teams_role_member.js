/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Role_MemberInputs */

const en_teams_role_member = /** @type {(inputs: Teams_Role_MemberInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Member`)
};

const pt_teams_role_member = /** @type {(inputs: Teams_Role_MemberInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Membro`)
};

/**
* | output |
* | --- |
* | "Member" |
*
* @param {Teams_Role_MemberInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_role_member = /** @type {((inputs?: Teams_Role_MemberInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Role_MemberInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_role_member(inputs)
	return en_teams_role_member(inputs)
});
export { teams_role_member as "teams.role.member" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Role_CaptainInputs */

const en_teams_role_captain = /** @type {(inputs: Teams_Role_CaptainInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Captain`)
};

const pt_teams_role_captain = /** @type {(inputs: Teams_Role_CaptainInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Capitão`)
};

/**
* | output |
* | --- |
* | "Captain" |
*
* @param {Teams_Role_CaptainInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_role_captain = /** @type {((inputs?: Teams_Role_CaptainInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Role_CaptainInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_role_captain(inputs)
	return en_teams_role_captain(inputs)
});
export { teams_role_captain as "teams.role.captain" }
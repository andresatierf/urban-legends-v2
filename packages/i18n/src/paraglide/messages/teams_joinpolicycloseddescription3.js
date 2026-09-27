/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Joinpolicycloseddescription3Inputs */

const en_teams_joinpolicycloseddescription3 = /** @type {(inputs: Teams_Joinpolicycloseddescription3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Only people the Captain invites can join.`)
};

const pt_teams_joinpolicycloseddescription3 = /** @type {(inputs: Teams_Joinpolicycloseddescription3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Só entra quem o Capitão convidar.`)
};

/**
* | output |
* | --- |
* | "Only people the Captain invites can join." |
*
* @param {Teams_Joinpolicycloseddescription3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_joinpolicycloseddescription3 = /** @type {((inputs?: Teams_Joinpolicycloseddescription3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Joinpolicycloseddescription3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_joinpolicycloseddescription3(inputs)
	return en_teams_joinpolicycloseddescription3(inputs)
});
export { teams_joinpolicycloseddescription3 as "teams.joinPolicyClosedDescription" }
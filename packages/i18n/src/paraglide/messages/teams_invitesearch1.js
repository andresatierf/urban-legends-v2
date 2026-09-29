/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Invitesearch1Inputs */

const en_teams_invitesearch1 = /** @type {(inputs: Teams_Invitesearch1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Search by name or email`)
};

const pt_teams_invitesearch1 = /** @type {(inputs: Teams_Invitesearch1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Procurar por nome ou email`)
};

/**
* | output |
* | --- |
* | "Search by name or email" |
*
* @param {Teams_Invitesearch1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_invitesearch1 = /** @type {((inputs?: Teams_Invitesearch1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Invitesearch1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_invitesearch1(inputs)
	return en_teams_invitesearch1(inputs)
});
export { teams_invitesearch1 as "teams.inviteSearch" }
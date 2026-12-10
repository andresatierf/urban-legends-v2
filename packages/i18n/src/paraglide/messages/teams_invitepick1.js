/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Invitepick1Inputs */

const en_teams_invitepick1 = /** @type {(inputs: Teams_Invitepick1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Search for someone and pick them to invite.`)
};

const pt_teams_invitepick1 = /** @type {(inputs: Teams_Invitepick1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Procura alguém e escolhe quem convidar.`)
};

/**
* | output |
* | --- |
* | "Search for someone and pick them to invite." |
*
* @param {Teams_Invitepick1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_invitepick1 = /** @type {((inputs?: Teams_Invitepick1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Invitepick1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_invitepick1(inputs)
	return en_teams_invitepick1(inputs)
});
export { teams_invitepick1 as "teams.invitePick" }
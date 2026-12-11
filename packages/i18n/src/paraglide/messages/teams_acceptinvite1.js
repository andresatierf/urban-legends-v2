/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Teams_Acceptinvite1Inputs */

const en_teams_acceptinvite1 = /** @type {(inputs: Teams_Acceptinvite1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Accept invite from ${i?.team}`)
};

const pt_teams_acceptinvite1 = /** @type {(inputs: Teams_Acceptinvite1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Aceitar o convite de ${i?.team}`)
};

/**
* | output |
* | --- |
* | "Accept invite from {team}" |
*
* @param {Teams_Acceptinvite1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_acceptinvite1 = /** @type {((inputs: Teams_Acceptinvite1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Acceptinvite1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_acceptinvite1(inputs)
	return en_teams_acceptinvite1(inputs)
});
export { teams_acceptinvite1 as "teams.acceptInvite" }
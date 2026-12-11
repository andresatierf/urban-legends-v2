/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Teams_Declineinvite1Inputs */

const en_teams_declineinvite1 = /** @type {(inputs: Teams_Declineinvite1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Decline invite from ${i?.team}`)
};

const pt_teams_declineinvite1 = /** @type {(inputs: Teams_Declineinvite1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Recusar o convite de ${i?.team}`)
};

/**
* | output |
* | --- |
* | "Decline invite from {team}" |
*
* @param {Teams_Declineinvite1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_declineinvite1 = /** @type {((inputs: Teams_Declineinvite1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Declineinvite1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_declineinvite1(inputs)
	return en_teams_declineinvite1(inputs)
});
export { teams_declineinvite1 as "teams.declineInvite" }
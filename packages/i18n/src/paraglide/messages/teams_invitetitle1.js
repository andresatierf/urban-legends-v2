/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Invitetitle1Inputs */

const en_teams_invitetitle1 = /** @type {(inputs: Teams_Invitetitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Invite to ${i?.name}`)
};

const pt_teams_invitetitle1 = /** @type {(inputs: Teams_Invitetitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Convidar para ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Invite to {name}" |
*
* @param {Teams_Invitetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_invitetitle1 = /** @type {((inputs: Teams_Invitetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Invitetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_invitetitle1(inputs)
	return en_teams_invitetitle1(inputs)
});
export { teams_invitetitle1 as "teams.inviteTitle" }
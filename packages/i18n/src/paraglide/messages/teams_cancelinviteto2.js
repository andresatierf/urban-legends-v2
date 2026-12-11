/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Cancelinviteto2Inputs */

const en_teams_cancelinviteto2 = /** @type {(inputs: Teams_Cancelinviteto2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Cancel invite to ${i?.name}`)
};

const pt_teams_cancelinviteto2 = /** @type {(inputs: Teams_Cancelinviteto2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Cancelar o convite a ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Cancel invite to {name}" |
*
* @param {Teams_Cancelinviteto2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_cancelinviteto2 = /** @type {((inputs: Teams_Cancelinviteto2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Cancelinviteto2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_cancelinviteto2(inputs)
	return en_teams_cancelinviteto2(inputs)
});
export { teams_cancelinviteto2 as "teams.cancelInviteTo" }
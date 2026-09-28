/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Cancelinvite1Inputs */

const en_teams_cancelinvite1 = /** @type {(inputs: Teams_Cancelinvite1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Cancel invite`)
};

const pt_teams_cancelinvite1 = /** @type {(inputs: Teams_Cancelinvite1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Cancelar convite`)
};

/**
* | output |
* | --- |
* | "Cancel invite" |
*
* @param {Teams_Cancelinvite1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_cancelinvite1 = /** @type {((inputs?: Teams_Cancelinvite1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Cancelinvite1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_cancelinvite1(inputs)
	return en_teams_cancelinvite1(inputs)
});
export { teams_cancelinvite1 as "teams.cancelInvite" }
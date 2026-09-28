/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Transferbody1Inputs */

const en_teams_transferbody1 = /** @type {(inputs: Teams_Transferbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You stay on the Team as a member.`)
};

const pt_teams_transferbody1 = /** @type {(inputs: Teams_Transferbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Continuas na Equipa como membro.`)
};

/**
* | output |
* | --- |
* | "You stay on the Team as a member." |
*
* @param {Teams_Transferbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_transferbody1 = /** @type {((inputs?: Teams_Transferbody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Transferbody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_transferbody1(inputs)
	return en_teams_transferbody1(inputs)
});
export { teams_transferbody1 as "teams.transferBody" }
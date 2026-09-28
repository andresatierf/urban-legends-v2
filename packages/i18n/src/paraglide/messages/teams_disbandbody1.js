/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Disbandbody1Inputs */

const en_teams_disbandbody1 = /** @type {(inputs: Teams_Disbandbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You're its only member, so leaving deletes the Team and frees its name.`)
};

const pt_teams_disbandbody1 = /** @type {(inputs: Teams_Disbandbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`És o único membro, por isso sair elimina a Equipa e liberta o nome.`)
};

/**
* | output |
* | --- |
* | "You're its only member, so leaving deletes the Team and frees its name." |
*
* @param {Teams_Disbandbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_disbandbody1 = /** @type {((inputs?: Teams_Disbandbody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Disbandbody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_disbandbody1(inputs)
	return en_teams_disbandbody1(inputs)
});
export { teams_disbandbody1 as "teams.disbandBody" }
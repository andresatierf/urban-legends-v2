/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Section_Teamreason1Inputs */

const en_teams_section_teamreason1 = /** @type {(inputs: Teams_Section_Teamreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Its name, and who can join it.`)
};

const pt_teams_section_teamreason1 = /** @type {(inputs: Teams_Section_Teamreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O nome e quem pode entrar.`)
};

/**
* | output |
* | --- |
* | "Its name, and who can join it." |
*
* @param {Teams_Section_Teamreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_section_teamreason1 = /** @type {((inputs?: Teams_Section_Teamreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Section_Teamreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_section_teamreason1(inputs)
	return en_teams_section_teamreason1(inputs)
});
export { teams_section_teamreason1 as "teams.section.teamReason" }
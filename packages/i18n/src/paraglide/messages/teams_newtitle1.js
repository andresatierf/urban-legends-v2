/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Newtitle1Inputs */

const en_teams_newtitle1 = /** @type {(inputs: Teams_Newtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`New team`)
};

const pt_teams_newtitle1 = /** @type {(inputs: Teams_Newtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nova equipa`)
};

/**
* | output |
* | --- |
* | "New team" |
*
* @param {Teams_Newtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_newtitle1 = /** @type {((inputs?: Teams_Newtitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Newtitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_newtitle1(inputs)
	return en_teams_newtitle1(inputs)
});
export { teams_newtitle1 as "teams.newTitle" }
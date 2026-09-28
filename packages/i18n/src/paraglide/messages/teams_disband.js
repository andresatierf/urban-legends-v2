/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_DisbandInputs */

const en_teams_disband = /** @type {(inputs: Teams_DisbandInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Leave and disband`)
};

const pt_teams_disband = /** @type {(inputs: Teams_DisbandInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sair e dissolver`)
};

/**
* | output |
* | --- |
* | "Leave and disband" |
*
* @param {Teams_DisbandInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_disband = /** @type {((inputs?: Teams_DisbandInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_DisbandInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_disband(inputs)
	return en_teams_disband(inputs)
});
export { teams_disband as "teams.disband" }
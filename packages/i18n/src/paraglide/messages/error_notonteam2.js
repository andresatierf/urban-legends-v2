/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Notonteam2Inputs */

const en_error_notonteam2 = /** @type {(inputs: Error_Notonteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That user has never been on this team.`)
};

const pt_error_notonteam2 = /** @type {(inputs: Error_Notonteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esse utilizador nunca esteve nesta equipa.`)
};

/**
* | output |
* | --- |
* | "That user has never been on this team." |
*
* @param {Error_Notonteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_notonteam2 = /** @type {((inputs?: Error_Notonteam2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Notonteam2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_notonteam2(inputs)
	return en_error_notonteam2(inputs)
});
export { error_notonteam2 as "error.notOnTeam" }
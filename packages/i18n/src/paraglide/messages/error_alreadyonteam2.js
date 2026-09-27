/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Alreadyonteam2Inputs */

const en_error_alreadyonteam2 = /** @type {(inputs: Error_Alreadyonteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You're already on a team in this competition.`)
};

const pt_error_alreadyonteam2 = /** @type {(inputs: Error_Alreadyonteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Já estás numa equipa nesta competição.`)
};

/**
* | output |
* | --- |
* | "You're already on a team in this competition." |
*
* @param {Error_Alreadyonteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_alreadyonteam2 = /** @type {((inputs?: Error_Alreadyonteam2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Alreadyonteam2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_alreadyonteam2(inputs)
	return en_error_alreadyonteam2(inputs)
});
export { error_alreadyonteam2 as "error.alreadyOnTeam" }
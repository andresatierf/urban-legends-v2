/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Emptybody1Inputs */

const en_teams_emptybody1 = /** @type {(inputs: Teams_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams appear here as they are created.`)
};

const pt_teams_emptybody1 = /** @type {(inputs: Teams_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As Equipas aparecem aqui à medida que são criadas.`)
};

/**
* | output |
* | --- |
* | "Teams appear here as they are created." |
*
* @param {Teams_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_emptybody1 = /** @type {((inputs?: Teams_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_emptybody1(inputs)
	return en_teams_emptybody1(inputs)
});
export { teams_emptybody1 as "teams.emptyBody" }
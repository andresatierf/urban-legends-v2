/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Role_Competitionmanager1Inputs */

const en_role_competitionmanager1 = /** @type {(inputs: Role_Competitionmanager1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Competition manager`)
};

const pt_role_competitionmanager1 = /** @type {(inputs: Role_Competitionmanager1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Gestor de competição`)
};

/**
* | output |
* | --- |
* | "Competition manager" |
*
* @param {Role_Competitionmanager1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const role_competitionmanager1 = /** @type {((inputs?: Role_Competitionmanager1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Role_Competitionmanager1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_role_competitionmanager1(inputs)
	return en_role_competitionmanager1(inputs)
});
export { role_competitionmanager1 as "role.competitionManager" }
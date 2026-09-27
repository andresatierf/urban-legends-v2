/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Roles_Emptybody1Inputs */

const en_roles_emptybody1 = /** @type {(inputs: Roles_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add a person below to share the work.`)
};

const pt_roles_emptybody1 = /** @type {(inputs: Roles_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adiciona uma pessoa abaixo para dividir o trabalho.`)
};

/**
* | output |
* | --- |
* | "Add a person below to share the work." |
*
* @param {Roles_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_emptybody1 = /** @type {((inputs?: Roles_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_emptybody1(inputs)
	return en_roles_emptybody1(inputs)
});
export { roles_emptybody1 as "roles.emptyBody" }
/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Roles_Rolefor1Inputs */

const en_roles_rolefor1 = /** @type {(inputs: Roles_Rolefor1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Role for ${i?.name}`)
};

const pt_roles_rolefor1 = /** @type {(inputs: Roles_Rolefor1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Função de ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Role for {name}" |
*
* @param {Roles_Rolefor1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_rolefor1 = /** @type {((inputs: Roles_Rolefor1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_Rolefor1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_rolefor1(inputs)
	return en_roles_rolefor1(inputs)
});
export { roles_rolefor1 as "roles.roleFor" }